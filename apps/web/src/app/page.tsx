import { CampusChat } from "@/components/campus-chat";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#fde68a_0,transparent_28%),radial-gradient(circle_at_bottom_right,#99f6e4_0,transparent_30%)]" />

      <section className="relative mx-auto w-full max-w-5xl rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-2xl shadow-slate-900/10 backdrop-blur sm:p-12">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
            Campus Sidekick
          </span>

          <span className="rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-900">
            Codelab · Part 2
          </span>
        </div>

        <p className="mb-3 font-mono text-sm uppercase tracking-[0.22em] text-teal-700">
          Plan your day
        </p>

        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          Turn your free afternoon into a plan that actually fits.
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          Tell Campus Sidekick your budget, available time, and what you want
          to do. It will build a plan using trusted campus information.
        </p>

        <div className="mt-10">
          <CampusChat />
        </div>
      </section>
    </main>
  );
}