import Link from "next/link";

import { listDistricts, totalInstallations } from "@/lib/data/district-stats";

export default function Home() {
  const districts = listDistricts();
  const total = totalInstallations();
  const top = districts.slice(0, 4);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-faint">
          Solar scheme advisor · Gujarat
        </p>
        <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          Should a solar pump make sense for your farm?
        </h1>
        <p className="max-w-xl text-lg text-ink-soft">
          Enter your land and pump details. KHOJ tells you which schemes you qualify for, what a
          system costs after subsidy, roughly when it pays back, and exactly where to apply in your
          state.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center rounded-sm bg-teal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            Get started — it&rsquo;s free
          </Link>
          <Link
            href="#how"
            className="inline-flex items-center rounded-sm border border-line bg-surface px-5 py-2.5 text-sm font-medium hover:bg-surface-sunk"
          >
            How it works
          </Link>
        </div>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-teal">
          Grounded in real installation records
        </h2>
        <p className="max-w-xl text-ink-soft">
          {total.toLocaleString("en-IN")} PM-KUSUM Component-B installations across{" "}
          {districts.length} Gujarat districts, so the guidance reflects what farmers near you
          actually did.
        </p>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-4">
          {top.map((d) => (
            <div key={d.district} className="flex flex-col gap-1 bg-surface px-4 py-3">
              <span className="font-mono text-xl tabular-nums text-gold">
                {d.installations.toLocaleString("en-IN")}
              </span>
              <span className="text-xs capitalize text-ink-faint">
                {d.district.toLowerCase()}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <ol className="flex flex-col gap-3 text-ink-soft">
          <li>
            <strong className="text-ink">1. Sign in</strong> — so your details are saved and you can
            come back to them.
          </li>
          <li>
            <strong className="text-ink">2. Enter your farm details</strong> — about ten questions,
            one screen.
          </li>
          <li>
            <strong className="text-ink">3. Read your result</strong> — eligibility, cost after
            subsidy, payback estimate, and the schemes worth applying for.
          </li>
        </ol>
      </section>

      <footer className="mt-auto flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-faint">
        <p>
          KHOJ is a student project. It is not a government website and cannot submit applications
          on your behalf. All figures are indicative estimates.
        </p>
        <p>
          <strong className="text-warn">Never pay a registration fee for PM-KUSUM.</strong> Official
          scheme websites end in .gov.in or .nic.in.
        </p>
      </footer>
    </main>
  );
}
