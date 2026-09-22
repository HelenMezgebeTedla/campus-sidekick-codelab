import { CampusChat } from "@/components/campus-chat";

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
        <section>
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-teal-700">
            Campus Sidekick
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">
            Chat with a planning agent
          </h1>
          <p className="mt-4 leading-7 text-slate-600">
            Send one message. LangGraph finds trusted campus options, then JSON Render turns the
            validated result into a simple interface.
          </p>

          <ol className="mt-8 space-y-4 text-sm text-slate-700">
            <li><strong>1. Chat:</strong> the student describes what they need.</li>
            <li><strong>2. Agent:</strong> LangGraph calls trusted campus tools.</li>
            <li><strong>3. UI:</strong> four safe component types render the plan.</li>
          </ol>
        </section>

        <section aria-label="Campus Sidekick chat">
          <CampusChat />
        </section>
      </div>
    </main>
  );
}
