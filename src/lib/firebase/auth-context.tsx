"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { firebaseAuth, firestore } from "./client";
import { isFirebaseConfigured } from "./config";

export type AuthState = {
  user: User | null;
  /** True until the first auth check settles, so guards don't flash. */
  loading: boolean;
  /** Set when the farmer has completed /onboarding. Null while unknown. */
  hasFarmProfile: boolean | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfileState: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Create the user document on first sign-in. Idempotent. */
async function ensureUserDoc(user: User) {
  const ref = doc(firestore(), "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName ?? "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  return ref;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Only "loading" when there is actually an auth check to wait for. Deriving the
  // initial value avoids a synchronous setState in the effect below.
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [hasFarmProfile, setHasFarmProfile] = useState<boolean | null>(null);

  const readProfileState = useCallback(async (u: User | null) => {
    if (!u) {
      setHasFarmProfile(null);
      return;
    }
    try {
      const snap = await getDoc(doc(firestore(), "users", u.uid, "farm", "current"));
      setHasFarmProfile(snap.exists());
    } catch {
      // Offline or rules not deployed yet — treat as unknown rather than false,
      // so we never bounce a farmer out of a page they belong on.
      setHasFarmProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onAuthStateChanged(firebaseAuth(), async (u) => {
      setUser(u);
      if (u) {
        await ensureUserDoc(u);
        await readProfileState(u);
      } else {
        setHasFarmProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [readProfileState]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(firebaseAuth(), email, password);
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(firebaseAuth(), email, password);
    if (name) await updateProfile(cred.user, { displayName: name });
    await ensureUserDoc(cred.user);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(firebaseAuth(), new GoogleAuthProvider());
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(firebaseAuth());
  }, []);

  const refreshProfileState = useCallback(() => readProfileState(user), [user, readProfileState]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      hasFarmProfile,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      refreshProfileState,
    }),
    [user, loading, hasFarmProfile, signIn, signUp, signInWithGoogle, signOut, refreshProfileState],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
