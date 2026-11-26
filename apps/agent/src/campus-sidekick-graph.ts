
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatGoogle } from "@langchain/google/node";
import {
  END,
  MessagesValue,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import { campusPlanSchema } from "@campus-sidekick/ui";
import { z } from "zod";
import { campusTools } from "./campus-tools";

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  throw new Error(
    "GOOGLE_API_KEY is missing. Copy apps/agent/.env.example to apps/agent/.env and add your AI Studio key.",
  );
}

const model = new ChatGoogle({
  apiKey,
  model: process.env.GOOGLE_MODEL ?? "gemini-3.8-flash",
});

const systemPrompt = `You are Campus Sidekick, a friendly planning agent for students in Nairobi.
Help students combine study, food, and fun without exceeding their stated money or time limits.
Never invent a venue or price. When local information is needed, use the supplied tools.
Show costs in KSh and finish with a clear total.`;

const CampusState = new StateSchema({
  messages: MessagesValue,
  ui: campusPlanSchema.nullable().default(null),
});

const CampusInput = z.object({
  messages: z.array(z.any()),
});

const modelWithTools = model.bindTools(campusTools);
const structuredModel = model.withStructuredOutput(campusPlanSchema);

async function callModel(state: typeof CampusState.State) {
  const response = await modelWithTools.invoke([
    new SystemMessage(systemPrompt),
    ...state.messages,
  ]);

  return {
    messages: [response],
  };
}

const toolNode = new ToolNode(campusTools);

function routeAfterAgent(state: typeof CampusState.State) {
  return toolsCondition(state) === "tools" ? "tools" : "present";
}

async function presentPlan(state: typeof CampusState.State) {
  const presentationPrompt = `You are the presentation layer for Campus Sidekick.

Create a CampusPlan from the student's request and the trusted tool results in the conversation.

Rules:
- Use only venues, activities, food options, descriptions, and prices found in the conversation.
- Never invent a venue or price.
- Use the student's stated budget for budgetKsh.
- totalCostKsh must equal the sum of all schedule item costs.
- remainingKsh must equal budgetKsh minus totalCostKsh.
- Keep the plan within the student's budget.
- Use KSh for costs.
- Create a useful title and short summary.
- Include at least one useful follow-up action.
- Keep the schedule practical and easy for a student to understand.`;

  const conversation = [...state.messages];

  while (conversation.length > 0) {
    const lastMessage = conversation[conversation.length - 1];

    if (!lastMessage || lastMessage.type !== "ai") {
      break;
    }

    conversation.pop();
  }

  const plan = await structuredModel.invoke([
    new SystemMessage(presentationPrompt),
    ...conversation,
    new HumanMessage(
      "Now create the final CampusPlan using the student's request and the trusted tool results above.",
    ),
  ]);

  return {
    ui: plan,
  };
}

export const graph = new StateGraph(CampusState, {
  input: CampusInput,
})
  .addNode("agent", callModel)
  .addNode("tools", toolNode)
  .addNode("present", presentPlan)
  .addEdge(START, "agent")
  .addConditionalEdges("agent", routeAfterAgent)
  .addEdge("tools", "agent")
  .addEdge("present", END)
  .compile();