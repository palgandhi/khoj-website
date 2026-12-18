import Link from "next/link";

import { RouteGuard } from "@/components/auth/route-guard";
import { UserMenu } from "@/components/auth/user-menu";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard>
      <div className="flex min-h-full flex-1 flex-col">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-6 py-3">
            <Link
              href="/dashboard"
              className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-faint hover:text-ink"
            >
              KHOJ
            </Link>
            <UserMenu />
          </div>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    </RouteGuard>
  );
}
