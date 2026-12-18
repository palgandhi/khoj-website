"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/firebase/auth-context";

export function UserMenu() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm text-ink-soft sm:inline">
        {user.displayName || user.email}
      </span>
      <Button
        variant="ghost"
        onClick={async () => {
          await signOut();
          router.push("/");
        }}
      >
        Sign out
      </Button>
    </div>
  );
}
