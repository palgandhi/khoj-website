"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FirebaseError } from "firebase/app";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useAuth } from "@/lib/firebase/auth-context";
import { isFirebaseConfigured, missingFirebaseKeys } from "@/lib/firebase/config";
import { useLanguage } from "@/lib/i18n/context";
import type { Messages } from "@/lib/i18n";

type Mode = "signin" | "signup";

function readableError(err: unknown, errors: Messages["login"]["errors"]): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/invalid-email":
        return errors.invalidEmail;
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return errors.wrongCreds;
      case "auth/email-already-in-use":
        return errors.emailInUse;
      case "auth/weak-password":
        return errors.weakPassword;
      case "auth/popup-closed-by-user":
        return errors.popupClosed;
      case "auth/popup-blocked":
        return errors.popupBlocked;
      case "auth/operation-not-allowed":
        return errors.opNotAllowed;
      case "auth/configuration-not-found":
        return errors.configNotFound;
      case "auth/unauthorized-domain":
        return errors.unauthDomain;
      case "auth/network-request-failed":
        return errors.network;
      default:
        return `${errors.fallback} (${err.code})`;
    }
  }
  return errors.fallback;
}

const inputClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink " +
  "placeholder:text-ink-faint focus:border-teal focus:outline-none";

export function LoginForm() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const configured = isFirebaseConfigured;

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      router.push("/onboarding");
    } catch (err) {
      setError(readableError(err, t.login.errors));
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <Notice tone="warn" label={t.login.setupTitle}>
        <p className="mb-2">{t.login.setupBody}</p>
        <p className="font-mono text-xs text-ink-soft">
          {t.login.setupMissing} {missingFirebaseKeys().join(", ")}
        </p>
      </Notice>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() =>
            mode === "signin" ? signIn(email, password) : signUp(email, password, name),
          );
        }}
      >
        {mode === "signup" ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium">
              {t.login.yourName}
            </label>
            <input
              id="name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder={t.login.namePlaceholder}
              required
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            {t.login.email}
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder={t.login.emailPlaceholder}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            {t.login.password}
          </label>
          <input
            id="password"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? t.login.passwordPlaceholder : ""}
            minLength={6}
            required
          />
        </div>

        {error ? (
          <Notice tone="error" label={t.login.errorTitle}>
            {error}
          </Notice>
        ) : null}

        <Button type="submit" disabled={busy}>
          {busy
            ? t.common.working
            : mode === "signin"
              ? t.login.signInBtn
              : t.login.createAccountBtn}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-line" />
        {t.common.or}
        <span className="h-px flex-1 bg-line" />
      </div>

      <Button variant="secondary" disabled={busy} onClick={() => void run(signInWithGoogle)}>
        {t.login.googleBtn}
      </Button>

      <p className="text-sm text-ink-soft">
        {mode === "signin" ? `${t.login.noAccount} ` : `${t.login.hasAccount} `}
        <button
          type="button"
          className="cursor-pointer text-teal underline underline-offset-2"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
          }}
        >
          {mode === "signin" ? t.login.switchCreate : t.login.switchSignIn}
        </button>
      </p>
    </div>
  );
}
