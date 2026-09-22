import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatGoogle } from "@langchain/google/node";
import { campusPlanSchema } from "@campus-sidekick/ui";
import { END, MessagesValue, START, StateGraph, StateSchema } from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import { campusTools } from "./campus-tools.js";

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

const presentationPrompt = `Turn the completed Campus Sidekick answer into the requested structured plan.
Use only venue names, descriptions, costs, and constraints supported by the conversation and tool results.
Make totalCostKsh equal the sum of the schedule costs and remainingKsh equal budgetKsh minus that total.
Include two concise follow-up actions tailored to this specific plan. Each action should suggest a
useful change the agent can make in the next conversational turn.`;

// LangGraph state holds both the conversation and the latest renderable plan.
const CampusState = new StateSchema({
  messages: MessagesValue,
  ui: campusPlanSchema.nullable().default(null),
});

const modelWithTools = model.bindTools(campusTools);
const structuredModel = model.withStructuredOutput(campusPlanSchema);
const toolNode = new ToolNode(campusTools);

// The agent decides whether it needs one of our trusted campus tools.
async function callModel(state: typeof CampusState.State) {
  const response = await modelWithTools.invoke([new SystemMessage(systemPrompt), ...state.messages]);
  return { messages: [response] };
}

async function presentPlan(state: typeof CampusState.State) {
  const plan = await structuredModel.invoke([
    new SystemMessage(presentationPrompt),
    ...state.messages,
    // Gemini requires a user turn after the agent's completed answer.
    new HumanMessage("Create the structured campus plan for the completed answer now."),
  ]);
  return { ui: plan };
}

function routeAfterAgent(state: typeof CampusState.State): "tools" | "present" {
  return toolsCondition(state) === "tools" ? "tools" : "present";
}

// Tool requests loop back to the agent. A normal answer moves to presentation.
export const graph = new StateGraph(CampusState)
  .addNode("agent", callModel)
  .addNode("tools", toolNode)
  .addNode("present", presentPlan)
  .addEdge(START, "agent")
  .addConditionalEdges("agent", routeAfterAgent)
  .addEdge("tools", "agent")
  .addEdge("present", END)
  .compile();
