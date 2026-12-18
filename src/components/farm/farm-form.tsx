"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_PROFILES } from "@/lib/data/demo-profiles";
import { districtsForState, irrigationSources, titleCaseDistrict } from "@/lib/data/districts";
import { parseFarmProfile } from "@/lib/engine/schema";
import type { FarmProfile, FarmerCategory, LandTenure, PumpType } from "@/lib/engine/types";
import { useAuth } from "@/lib/firebase/auth-context";
import { loadFarmProfile, saveFarmProfile } from "@/lib/firebase/farm";
import { formatMsg } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";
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
  pumpType: "diesel",
  pumpHp: "",
  pumpHoursPerDay: "",
  monthlyEnergySpendRs: "",
  gridConnected: false,
  hasLandProof: true,
  category: "general",
  hasBankAccount: true,
  irrigationSource: "Borewell",
};

const QUICK_ACRES = [1, 2, 4, 7.5];

export function FarmForm() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [step, setStep] = useState<0 | 1 | 2>(0);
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

  function validateStep(targetStep: 0 | 1 | 2): boolean {
    const nextErrors: Record<string, string> = {};
    const v = t.onboarding.validation;

    if (targetStep === 0) {
      if (!draft.state.trim()) nextErrors.state = v.state;
      if (!draft.district.trim()) nextErrors.district = v.district;
      if (draft.landAcres === "" || Number.isNaN(draft.landAcres) || draft.landAcres <= 0) {
        nextErrors.landAcres = v.landAcresPositive;
      } else if (draft.landAcres > 1000) {
        nextErrors.landAcres = v.landAcresMax;
      }
    }

    if (targetStep === 1 && !noPump) {
      if (draft.pumpHp === "" || Number.isNaN(draft.pumpHp) || draft.pumpHp < 0 || draft.pumpHp > 50) {
        nextErrors.pumpHp = v.pumpHp;
      }
      if (
        draft.pumpHoursPerDay === "" ||
        Number.isNaN(draft.pumpHoursPerDay) ||
        draft.pumpHoursPerDay < 0 ||
        draft.pumpHoursPerDay > 24
      ) {
        nextErrors.pumpHoursPerDay = v.pumpHours;
      }
      if (
        draft.monthlyEnergySpendRs !== "" &&
        (Number.isNaN(draft.monthlyEnergySpendRs) || draft.monthlyEnergySpendRs < 0)
      ) {
        nextErrors.monthlyEnergySpendRs = v.spend;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return false;
    }
    setErrors({});
    return true;
  }

  function applyPreset(id: string) {
    const preset = DEMO_PROFILES[id];
    if (!preset) return;
    setDraft({ ...preset });
    setErrors({});
    setSaveError(null);
  }

  async function submit() {
    if (!user) return;
    setSaveError(null);

    if (!validateStep(0)) {
      setStep(0);
      return;
    }
    if (!validateStep(1)) {
      setStep(1);
      return;
    }

    const candidate = {
      ...draft,
      landAcres: draft.landAcres === "" ? NaN : draft.landAcres,
      pumpHp: noPump ? 0 : draft.pumpHp === "" ? NaN : draft.pumpHp,
      pumpHoursPerDay: noPump ? 0 : draft.pumpHoursPerDay === "" ? NaN : draft.pumpHoursPerDay,
      monthlyEnergySpendRs: draft.monthlyEnergySpendRs === "" ? 0 : draft.monthlyEnergySpendRs,
      gridConnected: draft.pumpType === "electric" ? draft.gridConnected : false,
    };

    const parsed = parseFarmProfile(candidate);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }

    setSaving(true);
    try {
      await saveFarmProfile(user.uid, parsed.profile);
      router.push("/dashboard");
    } catch (err) {
      setSaveError(
        err instanceof Error && /permission/i.test(err.message)
          ? t.onboarding.saveErrorPermission
          : t.onboarding.saveErrorGeneric,
      );
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner label={t.onboarding.loadingForm} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      {/* Sample farm presets for effortless demos */}
      <div className="rounded border border-line bg-surface-sunk/60 p-4">
        <p className="mb-2.5 text-xs font-medium text-ink-soft">{t.onboarding.demoLabel}</p>
        <div className="flex flex-wrap gap-2">
          {t.onboarding.demoPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              title={p.description}
              className="cursor-pointer rounded-sm border border-line bg-surface px-3 py-1.5 text-left text-xs text-ink-soft transition-colors hover:border-teal hover:text-teal"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3-step progress bar */}
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-3 gap-2">
          {t.onboarding.steps.map((s, i) => {
            const active = step === i;
            const completed = step > i;
            return (
              <button
                key={s.title}
                type="button"
                onClick={() => {
                  if (i < step) setStep(i as 0 | 1 | 2);
                  else if (i === 1 && validateStep(0)) setStep(1);
                  else if (i === 2 && validateStep(0) && validateStep(1)) setStep(2);
                }}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? "border-teal bg-teal-wash text-teal"
                    : completed
                      ? "border-teal/40 bg-surface text-ink"
                      : "border-line bg-surface text-ink-faint"
                }`}
              >
                <span className="hidden sm:inline">{s.title}</span>
                <span className="sm:hidden">{`${i + 1}. ${s.short}`}</span>
              </button>
            );
          })}
        </div>
        <p className="text-right font-mono text-[0.7rem] text-ink-faint">
          {formatMsg(t.onboarding.stepOf, { current: step + 1, total: 3 })}
        </p>
      </div>

      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 2) {
            if (validateStep(step)) setStep((step + 1) as 0 | 1 | 2);
          } else {
            void submit();
          }
        }}
      >
        {/* ---------------- STEP 1: LAND ---------------- */}
        {step === 0 ? (
          <fieldset className="flex flex-col gap-5 rounded border border-line bg-surface p-5 sm:p-7">
            <legend className="px-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-teal">
              {t.onboarding.landLegend}
            </legend>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.onboarding.stateLabel} htmlFor="state">
                <Select
                  id="state"
                  value={draft.state}
                  onChange={(v) => {
                    set("state", v);
                    set("district", "");
                  }}
                  options={[
                    ...supportedStates.map((s) => ({ value: s.key, label: s.name })),
                    { value: "other", label: t.onboarding.otherState },
                  ]}
                />
              </Field>

              <Field
                label={t.onboarding.districtLabel}
                htmlFor="district"
                error={errors.district}
                hint={districts.length ? t.onboarding.districtHintRecords : t.onboarding.districtHintOther}
              >
                {districts.length ? (
                  <Select
                    id="district"
                    value={draft.district}
                    onChange={(v) => set("district", v)}
                    placeholder={t.onboarding.districtPlaceholder}
                    options={districts.map((d) => ({ value: d, label: titleCaseDistrict(d) }))}
                  />
                ) : (
                  <input
                    id="district"
                    className="w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm focus:border-teal focus:outline-none"
                    value={draft.district}
                    onChange={(e) => set("district", e.target.value)}
                    placeholder={t.onboarding.districtTextPlaceholder}
                  />
                )}
              </Field>
            </div>

            <Field
              label={t.onboarding.landAcresLabel}
              htmlFor="landAcres"
              hint={t.onboarding.landAcresHint}
              error={errors.landAcres}
            >
              <NumberInput
                id="landAcres"
                value={draft.landAcres}
                onChange={(v) => set("landAcres", v)}
                min={0.1}
                max={1000}
                step={0.1}
                suffix={t.common.acresUnit}
                placeholder={t.onboarding.landAcresPlaceholder}
              />
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-ink-faint">{t.onboarding.quickAcres}</span>
                {QUICK_ACRES.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => set("landAcres", val)}
                    className={`cursor-pointer rounded-xs border px-2 py-0.5 text-xs transition-colors ${
                      draft.landAcres === val
                        ? "border-teal bg-teal-wash text-teal"
                        : "border-line bg-surface-sunk text-ink-soft hover:border-ink-faint"
                    }`}
                  >
                    {val} {t.common.acresUnit}
                  </button>
                ))}
              </div>
            </Field>

            <Field label={t.onboarding.landTenureLabel} hint={t.onboarding.landTenureHint}>
              <Choice<LandTenure>
                value={draft.landTenure}
                onChange={(v) => set("landTenure", v)}
                options={[
                  { value: "own", label: t.onboarding.tenureOwn },
                  { value: "both", label: t.onboarding.tenureBoth },
                  { value: "rented", label: t.onboarding.tenureRented },
                ]}
              />
            </Field>

            <Field label={t.onboarding.waterSourceLabel} htmlFor="irrigationSource">
              <Select
                id="irrigationSource"
                value={draft.irrigationSource}
                onChange={(v) => set("irrigationSource", v)}
                options={irrigationSources.map((s) => ({
                  value: s,
                  label: t.onboarding.irrigationSources[s] ?? s,
                }))}
              />
            </Field>
          </fieldset>
        ) : null}

        {/* ---------------- STEP 2: PUMP ---------------- */}
        {step === 1 ? (
          <fieldset className="flex flex-col gap-5 rounded border border-line bg-surface p-5 sm:p-7">
            <legend className="px-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-teal">
              {t.onboarding.pumpLegend}
            </legend>

            <Field label={t.onboarding.pumpTypeLabel}>
              <Choice<PumpType>
                value={draft.pumpType}
                onChange={(v) => {
                  set("pumpType", v);
                  if (v === "none") {
                    set("pumpHp", "");
                    set("pumpHoursPerDay", "");
                    set("gridConnected", false);
                  } else if (v === "diesel") {
                    set("gridConnected", false);
                  } else {
                    set("gridConnected", true);
                  }
                }}
                options={[
                  {
                    value: "diesel",
                    label: t.onboarding.pumpOptions.diesel.label,
                    hint: t.onboarding.pumpOptions.diesel.hint,
                  },
                  {
                    value: "electric",
                    label: t.onboarding.pumpOptions.electric.label,
                    hint: t.onboarding.pumpOptions.electric.hint,
                  },
                  {
                    value: "none",
                    label: t.onboarding.pumpOptions.none.label,
                    hint: t.onboarding.pumpOptions.none.hint,
                  },
                ]}
              />
            </Field>

            {noPump ? (
              <Notice tone="info">{t.onboarding.noPumpNote}</Notice>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label={t.onboarding.pumpHpLabel}
                    htmlFor="pumpHp"
                    error={errors.pumpHp}
                    hint={t.onboarding.pumpHpHint}
                  >
                    <NumberInput
                      id="pumpHp"
                      value={draft.pumpHp}
                      onChange={(v) => set("pumpHp", v)}
                      min={0}
                      max={50}
                      step={0.5}
                      suffix={t.common.hpUnit}
                      placeholder={t.onboarding.pumpHpPlaceholder}
                    />
                  </Field>

                  <Field
                    label={t.onboarding.pumpHoursLabel}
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
                      suffix={t.common.hoursUnit}
                      placeholder={t.onboarding.pumpHoursPlaceholder}
                    />
                  </Field>
                </div>

                <Field
                  label={t.onboarding.spendLabel}
                  htmlFor="monthlyEnergySpendRs"
                  hint={t.onboarding.spendHint}
                  error={errors.monthlyEnergySpendRs}
                >
                  <NumberInput
                    id="monthlyEnergySpendRs"
                    value={draft.monthlyEnergySpendRs}
                    onChange={(v) => set("monthlyEnergySpendRs", v)}
                    min={0}
                    step={100}
                    suffix={t.common.perMonthUnit}
                    placeholder={t.onboarding.spendPlaceholder}
                  />
                </Field>

                {draft.pumpType === "electric" ? (
                  <Field label={t.onboarding.gridLabel} hint={t.onboarding.gridHint}>
                    <YesNo value={draft.gridConnected} onChange={(v) => set("gridConnected", v)} />
                  </Field>
                ) : null}
              </>
            )}
          </fieldset>
        ) : null}

        {/* ---------------- STEP 3: PAPERWORK ---------------- */}
        {step === 2 ? (
          <fieldset className="flex flex-col gap-5 rounded border border-line bg-surface p-5 sm:p-7">
            <legend className="px-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-teal">
              {t.onboarding.papersLegend}
            </legend>

            <Field label={t.onboarding.landProofLabel} hint={t.onboarding.landProofHint}>
              <YesNo value={draft.hasLandProof} onChange={(v) => set("hasLandProof", v)} />
            </Field>

            <Field label={t.onboarding.bankLabel} hint={t.onboarding.bankHint}>
              <YesNo value={draft.hasBankAccount} onChange={(v) => set("hasBankAccount", v)} />
            </Field>

            <Field label={t.onboarding.categoryLabel} htmlFor="category" hint={t.onboarding.categoryHint}>
              <Select
                id="category"
                value={draft.category}
                onChange={(v) => set("category", v as FarmerCategory)}
                options={[
                  { value: "general", label: t.onboarding.categories.general },
                  { value: "sc_st", label: t.onboarding.categories.sc_st },
                  { value: "small", label: t.onboarding.categories.small },
                  { value: "marginal", label: t.onboarding.categories.marginal },
                ]}
              />
            </Field>
          </fieldset>
        ) : null}

        {saveError ? (
          <Notice tone="error" label={t.onboarding.saveErrorTitle}>
            {saveError}
          </Notice>
        ) : null}

        {Object.keys(errors).length > 0 ? (
          <Notice tone="error" label={t.onboarding.checkErrors}>
            <ul className="list-disc pl-4">
              {Object.entries(errors).map(([k, v]) => (
                <li key={k}>{v}</li>
              ))}
            </ul>
          </Notice>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {step > 0 ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setErrors({});
                setStep((step - 1) as 0 | 1 | 2);
              }}
            >
              {t.common.back}
            </Button>
          ) : (
            <span />
          )}

          {step < 2 ? (
            <Button type="submit" className="px-6">
              {t.common.next}
            </Button>
          ) : (
            <Button type="submit" disabled={saving} className="px-6">
              {saving ? t.onboarding.savingBtn : t.onboarding.submitBtn}
            </Button>
          )}
        </div>

        <p className="text-xs text-ink-faint">{t.onboarding.privacyNote}</p>
      </form>
    </div>
  );
}
