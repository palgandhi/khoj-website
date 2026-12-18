"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/firebase/auth-context";
import { useLanguage } from "@/lib/i18n/context";

export function UserMenu() {
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  if (!user) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-[10rem] truncate text-sm text-ink-soft sm:inline">
        {user.displayName || user.email}
      </span>
      <Button
        variant="ghost"
        onClick={async () => {
          await signOut();
          router.push("/");
        }}
      >
        {t.common.signOut}
      </Button>
    </div>
  );
}
