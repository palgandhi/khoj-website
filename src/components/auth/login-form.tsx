"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FirebaseError } from "firebase/app";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useAuth } from "@/lib/firebase/auth-context";
import { isFirebaseConfigured, missingFirebaseKeys } from "@/lib/firebase/config";

type Mode = "signin" | "signup";

/** Turn Firebase error codes into something a farmer can act on. */
function readableError(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/invalid-email":
        return "That email address is not valid.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Email or password is incorrect. Check both and try again.";
      case "auth/email-already-in-use":
        return "An account already exists with this email. Sign in instead.";
      case "auth/weak-password":
        return "Password must be at least 6 characters.";
      case "auth/popup-closed-by-user":
        return "Google sign-in was closed before it finished.";
      case "auth/popup-blocked":
        return "Your browser blocked the Google sign-in window. Allow pop-ups and try again.";
      case "auth/operation-not-allowed":
        return "This sign-in method is not enabled in the Firebase console yet.";
      case "auth/configuration-not-found":
        // Authentication has never been initialised for the project. The config
        // is fine — the service itself does not exist yet.
        return (
          "Authentication is not set up for this Firebase project yet. In the Firebase " +
          "Console, open Authentication → Get started, then enable Email/Password and Google."
        );
      case "auth/unauthorized-domain":
        return "This domain is not in the Firebase authorised domains list. Add it under Authentication → Settings.";
      case "auth/network-request-failed":
        return "Could not reach Firebase. Check your internet connection.";
      default:
        return `Sign-in failed (${err.code}).`;
    }
  }
  return "Something went wrong. Try again.";
}

const inputClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink " +
  "placeholder:text-ink-faint focus:border-teal focus:outline-none";

export function LoginForm() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle } = useAuth();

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
      setError(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <Notice tone="warn" label="Setup needed">
        <p className="mb-2">
          Firebase is not configured yet, so sign-in is disabled. Copy{" "}
          <code className="font-mono text-xs">.env.example</code> to{" "}
          <code className="font-mono text-xs">.env.local</code> and fill in the values from your
          Firebase project settings, then restart the dev server.
        </p>
        <p className="font-mono text-xs text-ink-soft">Missing: {missingFirebaseKeys().join(", ")}</p>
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
              Your name
            </label>
            <input
              id="name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Rameshbhai Patel"
              required
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? "At least 6 characters" : ""}
            minLength={6}
            required
          />
        </div>

        {error ? (
          <Notice tone="error" label="Could not sign in">
            {error}
          </Notice>
        ) : null}

        <Button type="submit" disabled={busy}>
          {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <Button variant="secondary" disabled={busy} onClick={() => void run(signInWithGoogle)}>
        Continue with Google
      </Button>

      <p className="text-sm text-ink-soft">
        {mode === "signin" ? "No account yet? " : "Already have an account? "}
        <button
          type="button"
          className="text-teal underline underline-offset-2"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
          }}
        >
          {mode === "signin" ? "Create one" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
