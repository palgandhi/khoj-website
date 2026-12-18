"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Spinner } from "@/components/ui/spinner";
import { districtsForState, irrigationSources, titleCaseDistrict } from "@/lib/data/districts";
import { parseFarmProfile } from "@/lib/engine/schema";
import type { FarmProfile, FarmerCategory, LandTenure, PumpType } from "@/lib/engine/types";
import { useAuth } from "@/lib/firebase/auth-context";
import { loadFarmProfile, saveFarmProfile } from "@/lib/firebase/farm";
import { supportedStates } from "@/lib/states";
import { Choice, Field, NumberInput, Select, YesNo } from "./fields";

type Draft = Omit<FarmProfile, "landAcres" | "pumpHp" | "pumpHoursPerDay" | "monthlyEnergySpendRs"> & {
  landAcres: number | "";
  pumpHp: number | "";
  pumpHoursPerDay: number | "";
  monthlyEnergySpendRs: number | "";
};

const emptyDraft: Draft = {
  state: "gujarat",
  district: "",
  landAcres: "",
  landTenure: "own",
  pumpType: "electric",
  pumpHp: "",
  pumpHoursPerDay: "",
  monthlyEnergySpendRs: "",
  gridConnected: true,
  hasLandProof: true,
  category: "general",
  hasBankAccount: true,
  irrigationSource: "Borewell",
};

export function FarmForm() {
  const { user } = useAuth();
  const router = useRouter();

  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!user) return;
      try {
        const existing = await loadFarmProfile(user.uid);
        if (!cancelled && existing) setDraft({ ...emptyDraft, ...existing });
      } catch {
        // No saved profile yet, or rules not deployed — start from a blank form.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const districts = useMemo(() => districtsForState(draft.state), [draft.state]);
  const noPump = draft.pumpType === "none";

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  }

  async function submit() {
    if (!user) return;
    setSaveError(null);

    const candidate = {
      ...draft,
      landAcres: draft.landAcres === "" ? NaN : draft.landAcres,
      pumpHp: noPump ? 0 : draft.pumpHp === "" ? NaN : draft.pumpHp,
      pumpHoursPerDay: noPump ? 0 : draft.pumpHoursPerDay === "" ? NaN : draft.pumpHoursPerDay,
      monthlyEnergySpendRs: draft.monthlyEnergySpendRs === "" ? 0 : draft.monthlyEnergySpendRs,
    };

    const parsed = parseFarmProfile(candidate);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      const first = document.querySelector<HTMLElement>("[data-error='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSaving(true);
    try {
      await saveFarmProfile(user.uid, parsed.profile);
      router.push("/dashboard");
    } catch (err) {
      setSaveError(
        err instanceof Error && /permission/i.test(err.message)
          ? "Firestore refused the write. Deploy the security rules with: npx firebase deploy --only firestore:rules"
          : "Could not save your details. Check your connection and try again.",
      );
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner label="Loading your details" />
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* ---------------- land ---------------- */}
        <fieldset className="flex flex-col gap-5 rounded border border-line bg-surface p-5 sm:p-6">
          <legend className="px-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-teal">
            Your land
          </legend>

          <Field label="State" htmlFor="state">
            <Select
              id="state"
              value={draft.state}
              onChange={(v) => {
                set("state", v);
                set("district", "");
              }}
              options={[
                ...supportedStates.map((s) => ({ value: s.key, label: s.name })),
                { value: "other", label: "Another state" },
              ]}
            />
          </Field>

          <div data-error={Boolean(errors.district)}>
            <Field
              label="District"
              htmlFor="district"
              error={errors.district}
              hint={
                districts.length
                  ? "We hold real installation records for these districts."
                  : "Type your district name."
              }
            >
              {districts.length ? (
                <Select
                  id="district"
                  value={draft.district}
                  onChange={(v) => set("district", v)}
                  placeholder="Choose your district"
                  options={districts.map((d) => ({ value: d, label: titleCaseDistrict(d) }))}
                />
              ) : (
                <input
                  id="district"
                  className="w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm focus:border-teal focus:outline-none"
                  value={draft.district}
                  onChange={(e) => set("district", e.target.value)}
                  placeholder="District name"
                />
              )}
            </Field>
          </div>

          <div data-error={Boolean(errors.landAcres)}>
            <Field label="How much land do you farm?" htmlFor="landAcres" error={errors.landAcres}>
              <NumberInput
                id="landAcres"
                value={draft.landAcres}
                onChange={(v) => set("landAcres", v)}
                min={0.1}
                max={1000}
                step={0.1}
                suffix="acres"
                placeholder="e.g. 4"
              />
            </Field>
          </div>

          <Field label="Is the land yours?" hint="Most schemes need land in your own name.">
            <Choice<LandTenure>
              value={draft.landTenure}
              onChange={(v) => set("landTenure", v)}
              options={[
                { value: "own", label: "My own" },
                { value: "both", label: "Own + rented" },
                { value: "rented", label: "Rented only" },
              ]}
            />
          </Field>

          <Field label="Where does your water come from?" htmlFor="irrigationSource">
            <Select
              id="irrigationSource"
              value={draft.irrigationSource}
              onChange={(v) => set("irrigationSource", v)}
              options={irrigationSources.map((s) => ({ value: s, label: s }))}
            />
          </Field>
        </fieldset>

        {/* ---------------- pump ---------------- */}
        <fieldset className="flex flex-col gap-5 rounded border border-line bg-surface p-5 sm:p-6">
          <legend className="px-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-teal">
            Your pump
          </legend>

          <Field label="What do you pump water with today?">
            <Choice<PumpType>
              value={draft.pumpType}
              onChange={(v) => {
                set("pumpType", v);
                if (v === "none") {
                  set("pumpHp", "");
                  set("pumpHoursPerDay", "");
                }
                if (v === "diesel") set("gridConnected", false);
              }}
              options={[
                { value: "electric", label: "Electric" },
                { value: "diesel", label: "Diesel" },
                { value: "none", label: "No pump" },
              ]}
            />
          </Field>

          {!noPump ? (
            <>
              <div data-error={Boolean(errors.pumpHp)}>
                <Field label="Pump size" htmlFor="pumpHp" error={errors.pumpHp} hint="Shown on the pump plate, in HP.">
                  <NumberInput
                    id="pumpHp"
                    value={draft.pumpHp}
                    onChange={(v) => set("pumpHp", v)}
                    min={0}
                    max={50}
                    step={0.5}
                    suffix="HP"
                    placeholder="e.g. 7.5"
                  />
                </Field>
              </div>

              <div data-error={Boolean(errors.pumpHoursPerDay)}>
                <Field
                  label="Hours you run it on a watering day"
                  htmlFor="pumpHoursPerDay"
                  error={errors.pumpHoursPerDay}
                >
                  <NumberInput
                    id="pumpHoursPerDay"
                    value={draft.pumpHoursPerDay}
                    onChange={(v) => set("pumpHoursPerDay", v)}
                    min={0}
                    max={24}
                    step={0.5}
                    suffix="hours"
                    placeholder="e.g. 6"
                  />
                </Field>
              </div>
            </>
          ) : (
            <Notice tone="info">
              With no pump today, we size a system from your land area instead.
            </Notice>
          )}

          <Field
            label="Monthly spend on irrigation energy"
            htmlFor="monthlyEnergySpendRs"
            hint="Diesel or electricity, whichever you pay for watering. A rough figure is fine."
          >
            <NumberInput
              id="monthlyEnergySpendRs"
              value={draft.monthlyEnergySpendRs}
              onChange={(v) => set("monthlyEnergySpendRs", v)}
              min={0}
              step={100}
              suffix="₹ / month"
              placeholder="e.g. 3000"
            />
          </Field>

          <Field label="Is your pump connected to the electricity grid?">
            <YesNo value={draft.gridConnected} onChange={(v) => set("gridConnected", v)} />
          </Field>
        </fieldset>
      </div>

      {/* ---------------- paperwork ---------------- */}
      <fieldset className="flex flex-col gap-5 rounded border border-line bg-surface p-5 sm:p-6">
        <legend className="px-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-teal">
          Paperwork
        </legend>
        <div className="grid gap-5 lg:grid-cols-3">
          <Field
            label="Do you have a land record in your name?"
            hint="7/12 utara in Gujarat. This one decides whether you can apply at all."
          >
            <YesNo value={draft.hasLandProof} onChange={(v) => set("hasLandProof", v)} />
          </Field>

          <Field label="Do you have an Aadhaar-linked bank account?" hint="Subsidy is paid directly into it.">
            <YesNo value={draft.hasBankAccount} onChange={(v) => set("hasBankAccount", v)} />
          </Field>

          <Field label="Which category do you fall under?" hint="Some states add a top-up subsidy.">
            <Select
              id="category"
              value={draft.category}
              onChange={(v) => set("category", v as FarmerCategory)}
              options={[
                { value: "general", label: "General" },
                { value: "sc_st", label: "SC / ST" },
                { value: "small", label: "Small farmer (under 2 ha)" },
                { value: "marginal", label: "Marginal farmer (under 1 ha)" },
              ]}
            />
          </Field>
        </div>
      </fieldset>

      {saveError ? (
        <Notice tone="error" label="Could not save">
          {saveError}
        </Notice>
      ) : null}

      {Object.keys(errors).length > 0 ? (
        <Notice tone="error" label="Check these answers">
          <ul className="list-disc pl-4">
            {Object.entries(errors).map(([k, v]) => (
              <li key={k}>{v}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={saving} className="px-6">
          {saving ? "Saving…" : "See my result"}
        </Button>
        <p className="text-sm text-ink-faint">
          Your answers are private to your account and are not shared with any government platform.
        </p>
      </div>
    </form>
  );
}
