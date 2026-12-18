import Link from "next/link";

import { districtStats, listDistricts, totalInstallations } from "@/lib/data/district-stats";
import { titleCaseDistrict } from "@/lib/data/districts";
import { num } from "@/lib/format";

export default function Home() {
  const districts = listDistricts();
  const total = totalInstallations();
  const villages = Object.values(districtStats).reduce((s, d) => s + d.villages_covered, 0);
  const top = districts.slice(0, 6);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <span className="font-mono text-sm font-semibold tracking-[0.18em]">KHOJ</span>
          <Link
            href="/login"
            className="rounded-sm border border-line bg-surface px-4 py-2 text-sm hover:bg-surface-sunk"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 sm:px-8">
        {/* hero */}
        <section className="grid gap-12 border-b border-line py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-24">
          <div className="flex flex-col gap-6">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-faint">
              Solar scheme advisor · Gujarat
            </p>
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Should a solar pump make sense for your farm?
            </h1>
            <p className="max-w-xl text-lg text-ink-soft">
              Enter your land and pump details. KHOJ tells you which schemes you qualify for, what a system
              costs after subsidy, roughly when it pays back, and exactly where to apply in your state.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center rounded-sm bg-teal px-6 py-3 text-sm font-medium text-white hover:opacity-90"
              >
                Check my farm — it&rsquo;s free
              </Link>
              <Link
                href="#how"
                className="inline-flex items-center rounded-sm border border-line bg-surface px-6 py-3 text-sm font-medium hover:bg-surface-sunk"
              >
                How it works
              </Link>
            </div>
          </div>

          {/* real numbers, not an illustration */}
          <div className="flex flex-col gap-px overflow-hidden rounded border border-line bg-line">
            <div className="flex flex-col gap-1 bg-surface px-6 py-5">
              <span className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-ink-faint">
                Grounded in real records
              </span>
              <span className="font-mono text-4xl tabular-nums text-gold">{num(total)}</span>
              <span className="text-sm text-ink-soft">
                PM-KUSUM Component B installations across {districts.length} Gujarat districts and{" "}
                {num(villages)} villages
              </span>
            </div>
            <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
              {top.map((d) => (
                <div key={d.district} className="flex flex-col gap-0.5 bg-surface px-4 py-3">
                  <span className="font-mono text-lg tabular-nums text-ink">{num(d.installations)}</span>
                  <span className="text-xs text-ink-faint">{titleCaseDistrict(d.district)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* how */}
        <section id="how" className="grid gap-10 border-b border-line py-16 lg:grid-cols-3">
          {[
            {
              n: "01",
              t: "Tell us about your farm",
              d: "Ten questions on one screen — land, pump, what you spend on diesel or electricity, and what paperwork you hold.",
            },
            {
              n: "02",
              t: "We work out the numbers",
              d: "Eligibility, subsidy, your own share and a payback range — all computed from benchmark rates, never guessed.",
            },
            {
              n: "03",
              t: "You get a straight answer",
              d: "Whether it is worth it, which schemes fit, what documents to gather, and which office actually takes your application.",
            },
          ].map((s) => (
            <div key={s.n} className="flex flex-col gap-3">
              <span className="font-mono text-sm tabular-nums text-gold">{s.n}</span>
              <h2 className="text-xl font-semibold tracking-tight">{s.t}</h2>
              <p className="text-ink-soft">{s.d}</p>
            </div>
          ))}
        </section>

        {/* honesty */}
        <section className="grid gap-10 py-16 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">What KHOJ will not do</h2>
            <ul className="flex flex-col gap-3 text-ink-soft">
              <li>
                <strong className="text-ink">It will not submit your application.</strong> Applications go
                through your state nodal agency — GEDA in Gujarat. We point you there.
              </li>
              <li>
                <strong className="text-ink">It will not promise you money.</strong> Every figure is an
                indicative estimate from benchmark rates, not a sanctioned amount.
              </li>
              <li>
                <strong className="text-ink">It will never ask you to pay a fee.</strong> KHOJ is free, and
                so is applying for these schemes.
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded border-l-[3px] border-gold bg-gold-wash p-6">
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-warn">
              Protect yourself
            </span>
            <p className="text-ink">
              Any website charging a registration fee for a PM-KUSUM solar pump is almost certainly fake.
            </p>
            <p className="text-sm text-ink-soft">
              Official scheme websites end in <code className="font-mono">.gov.in</code> or{" "}
              <code className="font-mono">.nic.in</code>. If someone asks you to pay to register, stop and
              check with your DISCOM or GEDA office directly.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-[1600px] px-5 py-6 text-xs text-ink-faint sm:px-8">
          KHOJ is a student project. It is not a government website. Installation records are real
          PM-KUSUM beneficiary data; farm and consumption attributes are modelled from the KHOJ farmer
          survey (n=66).
        </div>
      </footer>
    </div>
  );
}
