import Link from "next/link";

import { RouteGuard } from "@/components/auth/route-guard";
import { UserMenu } from "@/components/auth/user-menu";
import { Nav } from "@/components/shell/nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard>
      <div className="flex min-h-full flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-[1600px] items-center gap-6 px-5 py-3 sm:px-8">
            <Link
              href="/dashboard"
              className="font-mono text-sm font-semibold tracking-[0.18em] text-ink hover:text-teal"
            >
              KHOJ
            </Link>
            <div className="hidden flex-1 md:block">
              <Nav />
            </div>
            <div className="ml-auto">
              <UserMenu />
            </div>
          </div>
          <div className="border-t border-line px-5 py-2 md:hidden">
            <Nav />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-line bg-surface">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-1 px-5 py-5 text-xs text-ink-faint sm:px-8">
            <p>
              KHOJ is a student project. It is not a government website and cannot submit applications on
              your behalf. All figures are indicative estimates.
            </p>
            <p>
              <span className="text-warn">Never pay a registration fee for PM-KUSUM.</span> Official scheme
              websites end in .gov.in or .nic.in.
            </p>
          </div>
        </footer>
      </div>
    </RouteGuard>
  );
}
