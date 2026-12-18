"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/lib/firebase/auth-context";

/**
 * Client-side guard for signed-in pages.
 *
 * This is a UX guard, not the security boundary — Firebase keeps its session in
 * IndexedDB rather than a cookie, so server middleware cannot read it. The real
 * protection is firestore.rules, which refuses to serve one farmer's data to
 * another regardless of what the UI does.
 *
 * `children` is always rendered, never returned early. Next.js validates every
 * segment for instant navigation, and a layout that conditionally omits its
 * children drops that subtree from validation. While auth is settling the
 * subtree is instead hidden and marked inert, so it cannot be seen, focused or
 * read by a screen reader.
 *
 * Because children mount before `user` exists, any child that needs the signed-in
 * user must read it from `useAuth()` and handle `user === null` rather than
 * assuming the guard already filtered it out.
 */
export function RouteGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const blocked = loading || !user;

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  return (
    <div className="relative flex flex-1 flex-col">
      <div
        className="flex flex-1 flex-col"
        inert={blocked}
        style={blocked ? { visibility: "hidden" } : undefined}
      >
        {children}
      </div>

      {blocked ? (
        <div className="absolute inset-0 flex items-center justify-center bg-ground">
          <Spinner label={loading ? "Checking your sign-in" : "Redirecting to sign-in"} />
        </div>
      ) : null}
    </div>
  );
}
