/**
 * Firebase web config, read from NEXT_PUBLIC_* env vars.
 *
 * These values are public by design — they identify the project, they do not
 * authorise access. The real access boundary is firestore.rules.
 */

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
} as const;

/** True when every required key is present, so the UI can explain itself instead of crashing. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
);

export function getFirebaseConfig() {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured. Copy .env.example to .env.local and fill in the " +
        "NEXT_PUBLIC_FIREBASE_* values from your Firebase project settings.",
    );
  }
  return firebaseConfig as Required<typeof firebaseConfig>;
}

/** Which keys are missing — used by the setup notice on the login screen. */
export function missingFirebaseKeys(): string[] {
  return Object.entries(firebaseConfig)
    .filter(([, v]) => !v)
    .map(([k]) => `NEXT_PUBLIC_FIREBASE_${k.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}`);
}
