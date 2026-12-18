"use client";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import type { Assessment, FarmProfile } from "@/lib/engine/types";
import { firestore } from "./client";

/** One farm profile per user, pinned to `current` to match firestore.rules. */
export async function saveFarmProfile(uid: string, profile: FarmProfile): Promise<void> {
  await setDoc(doc(firestore(), "users", uid, "farm", "current"), {
    ...profile,
    updatedAt: serverTimestamp(),
  });
}

export async function loadFarmProfile(uid: string): Promise<FarmProfile | null> {
  const snap = await getDoc(doc(firestore(), "users", uid, "farm", "current"));
  if (!snap.exists()) return null;
  const data = snap.data() as FarmProfile & { updatedAt?: unknown };
  // Drop the server timestamp — it is storage bookkeeping, not part of the profile.
  delete (data as { updatedAt?: unknown }).updatedAt;
  return data as FarmProfile;
}

/**
 * Assessments are append-only by rule, so each run is kept rather than
 * overwritten. A past assessment records what the farmer was actually told.
 */
export async function saveAssessment(uid: string, assessment: Assessment): Promise<void> {
  await addDoc(collection(firestore(), "users", uid, "assessments"), {
    verdict: assessment.verdict,
    headline: assessment.headline,
    primarySchemeSlug: assessment.primarySchemeSlug,
    farmerShare: assessment.payback.farmerShare,
    paybackYearsLow: assessment.payback.paybackYearsLow,
    paybackYearsHigh: assessment.payback.paybackYearsHigh,
    recommendedHp: assessment.payback.recommendedHp,
    district: assessment.district,
    stateKey: assessment.stateKey,
    createdAt: serverTimestamp(),
  });
}

export type AssessmentHistoryRow = {
  id: string;
  verdict: string;
  headline: string;
  farmerShare: number;
  paybackYearsLow: number;
  paybackYearsHigh: number;
  createdAt: Date | null;
};

export async function loadAssessmentHistory(uid: string, max = 5): Promise<AssessmentHistoryRow[]> {
  const q = query(
    collection(firestore(), "users", uid, "assessments"),
    orderBy("createdAt", "desc"),
    limit(max),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    const ts = data.createdAt as { toDate?: () => Date } | undefined;
    return {
      id: d.id,
      verdict: String(data.verdict ?? ""),
      headline: String(data.headline ?? ""),
      farmerShare: Number(data.farmerShare ?? 0),
      paybackYearsLow: Number(data.paybackYearsLow ?? 0),
      paybackYearsHigh: Number(data.paybackYearsHigh ?? 0),
      createdAt: ts?.toDate ? ts.toDate() : null,
    };
  });
}
