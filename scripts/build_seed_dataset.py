#!/usr/bin/env python3
"""
Build the KHOJ seed dataset.

Maps every row of the real Gujarat PM-KUSUM Component-B beneficiary list into the
33-column schema of the KHOJ farmer survey, so the website has one dataset in one
shape. Real attributes from the beneficiary list are carried through untouched;
the remaining survey fields are derived from relationships measured in the survey
itself (see DATA_DICTIONARY.md for per-column provenance).

Deterministic: fixed RNG seed, so re-running gives byte-identical output.

Usage:
    python3 scripts/build_seed_dataset.py
    python3 scripts/build_seed_dataset.py --limit 500 --out data/seed/sample
"""

import argparse
import csv
import json
import math
import random
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path

try:
    import openpyxl
except ImportError:
    sys.exit("openpyxl required:  pip install openpyxl")

ROOT = Path(__file__).resolve().parent.parent
SURVEY_XLSX = ROOT / "KHOJ_Farmer_Final_DATA_with_Graphs.xlsx"
BENEFICIARY_CSV = ROOT / "BeneficiaryList_15-12-2026-2.csv"

SEED = 42

# The survey's own column order is the canonical website schema.
SURVEY_COLUMNS = [
    "respondent_id", "recruitment_source", "F01_consent", "F02_taluka", "F03_fill_mode",
    "F04_land_acres", "F05_land_tenure", "main_crops", "household_size", "age_group",
    "education", "farm_hours_per_day", "irrigation_source", "main_irrigation_pump",
    "main_pump_hp", "pump_hours_per_day", "monthly_irrigation_energy_spend_rs",
    "monthly_electricity_bill_rs", "monthly_electricity_units_kwh",
    "power_cut_hours_per_day", "heard_solar_pump", "solar_knowledge_level",
    "aware_pm_kusum", "aware_subsidy", "installed_solar_pump",
    "main_barrier_not_installing", "max_investment_rs", "consider_if_subsidy",
    "would_share_with_neighbours", "biggest_concern", "adoption_likelihood_3yr_1to5",
    "visible_solar_installation",
]

# Columns added for beneficiary records. Real administrative data the survey never collected.
EXTRA_COLUMNS = [
    "record_source", "district", "village", "discom", "gender", "pump_type",
    "pump_sub_type", "pump_category", "year_of_installation", "ea_vendor",
    "scheme_component", "application_year", "application_number",
]

OUT_COLUMNS = SURVEY_COLUMNS + EXTRA_COLUMNS

# Regional crop weighting. Heuristic, using only the survey's own crop vocabulary.
# South-Gujarat tribal belt (Narmada/Dang/Tapi/Valsad/Navsari) is paddy+maize heavy;
# north Gujarat leans bajra/castor-substitute fodder; Saurashtra leans cotton/groundnut.
SOUTH = {"NARMADA", "DANG", "TAPI", "VALSAD", "NAVSARI", "CHHOTAUDEPUR", "SURAT", "BHARUCH"}
NORTH = {"BANAS KANTHA", "SABAR KANTHA", "PATAN", "MAHESANA", "ARVALLI", "GANDHINAGAR"}
SAURASHTRA = {"GIR SOMNATH", "JUNAGADH", "AMRELI", "BHAVNAGAR", "RAJKOT", "MORBI",
              "JAMNAGAR", "DEVBHUMI DWARKA", "PORBANDAR", "BOTAD", "SURENDRANAGAR"}

CROP_WEIGHTS = {
    "south":      {"Paddy": 5, "Maize": 4, "Tuver / pulses": 4, "Vegetables": 3,
                   "Fodder": 3, "Wheat": 2, "Cotton": 2, "Banana": 1, "Bajra": 1},
    "north":      {"Wheat": 5, "Bajra": 4, "Fodder": 4, "Vegetables": 2,
                   "Tuver / pulses": 2, "Maize": 2, "Cotton": 1},
    "saurashtra": {"Cotton": 5, "Bajra": 4, "Wheat": 3, "Fodder": 3,
                   "Tuver / pulses": 2, "Vegetables": 2},
    "other":      {"Wheat": 4, "Cotton": 3, "Bajra": 3, "Fodder": 3, "Maize": 2,
                   "Tuver / pulses": 2, "Vegetables": 2, "Paddy": 1},
}


def region_of(district: str) -> str:
    d = district.strip().upper()
    if d in SOUTH:
        return "south"
    if d in NORTH:
        return "north"
    if d in SAURASHTRA:
        return "saurashtra"
    return "other"


# --------------------------------------------------------------------------
# Load the survey (the schema + the statistical reference)
# --------------------------------------------------------------------------

def load_survey():
    wb = openpyxl.load_workbook(SURVEY_XLSX, data_only=True)
    ws = wb["farmers form data"]
    rows = list(ws.iter_rows(min_row=2, values_only=True))
    header = rows[0]
    idx = {h: i for i, h in enumerate(header) if h}
    records = []
    for r in rows[1:]:
        if r[0] is None:
            continue
        records.append({k: r[i] for k, i in idx.items()})
    return records


def num(v, default=0.0):
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


class SurveyProfile:
    """Empirical distributions and relationships measured from the 66 survey responses."""

    def __init__(self, survey):
        self.survey = survey
        self.categorical = {}
        for col in ["F05_land_tenure", "household_size", "age_group", "education",
                    "farm_hours_per_day", "irrigation_source", "power_cut_hours_per_day",
                    "would_share_with_neighbours"]:
            vals = [r[col] for r in survey if r.get(col) not in (None, "")]
            self.categorical[col] = Counter(str(v) for v in vals)

        # pump run-hours, observed values only
        self.pump_hours = [num(r["pump_hours_per_day"]) for r in survey
                           if num(r["pump_hours_per_day"]) > 0]

        # load factor: units / (hp * 0.746 kW/HP * hours * 30 days)
        lf = []
        for r in survey:
            hp, hrs = num(r["main_pump_hp"]), num(r["pump_hours_per_day"])
            units = num(r["monthly_electricity_units_kwh"])
            if hp > 0 and hrs > 0 and units > 0:
                lf.append(units / (hp * 0.746 * hrs * 30))
        self.load_factors = sorted(lf)

        # tariff band (Rs per unit) and irrigation spend per unit
        self.rs_per_unit = sorted(
            num(r["monthly_electricity_bill_rs"]) / num(r["monthly_electricity_units_kwh"])
            for r in survey if num(r["monthly_electricity_units_kwh"]) > 0
        )
        self.spend_per_unit = sorted(
            num(r["monthly_irrigation_energy_spend_rs"]) / num(r["monthly_electricity_units_kwh"])
            for r in survey
            if num(r["monthly_electricity_units_kwh"]) > 0
            and num(r["monthly_irrigation_energy_spend_rs"]) > 0
        )

        # acreage conditioned on pump HP
        by_hp = defaultdict(list)
        for r in survey:
            by_hp[num(r["main_pump_hp"])].append(num(r["F04_land_acres"]))
        self.acres_by_hp = {hp: sorted(v) for hp, v in by_hp.items() if v}
        all_acres = sorted(num(r["F04_land_acres"]) for r in survey)
        self.acres_all = all_acres
        self.acres_min, self.acres_max = all_acres[0], all_acres[-1]

    def pick(self, rng, col):
        c = self.categorical[col]
        return rng.choices(list(c.keys()), weights=list(c.values()), k=1)[0]

    def acres_for_hp(self, rng, hp):
        """Sample acreage for a pump size, interpolating when that HP is unobserved."""
        pool = self.acres_by_hp.get(hp)
        if not pool or len(pool) < 3:
            # nearest observed HP with a usable sample
            candidates = [h for h, v in self.acres_by_hp.items() if h > 0 and len(v) >= 3]
            if candidates:
                nearest = min(candidates, key=lambda h: abs(h - hp))
                pool = self.acres_by_hp[nearest]
            else:
                pool = self.acres_all
        base = rng.choice(pool)
        # jitter so 22k rows don't collapse onto 66 distinct values
        val = base * rng.lognormvariate(0, 0.28)
        return round(min(max(val, self.acres_min), self.acres_max), 1)


def sample_continuous(rng, sorted_vals, spread=0.18, clamp_observed=False):
    """Draw from an empirical distribution with light multiplicative jitter.

    clamp_observed=True holds the result inside the observed min/max, for
    quantities that are externally fixed (a regulated tariff, for instance)
    rather than merely varying between farms.
    """
    base = rng.choice(sorted_vals)
    val = base * rng.lognormvariate(0, spread)
    lo, hi = (sorted_vals[0], sorted_vals[-1]) if clamp_observed \
        else (sorted_vals[0] * 0.6, sorted_vals[-1] * 1.4)
    return min(max(val, lo), hi)


def pick_crops(rng, region):
    weights = CROP_WEIGHTS[region]
    n = rng.choices([1, 2, 3], weights=[52, 33, 15], k=1)[0]
    crops, pool = [], dict(weights)
    for _ in range(min(n, len(pool))):
        choice = rng.choices(list(pool.keys()), weights=list(pool.values()), k=1)[0]
        crops.append(choice)
        pool.pop(choice)
    return "; ".join(crops)


# --------------------------------------------------------------------------
# Beneficiary -> survey schema
# --------------------------------------------------------------------------

def parse_application_number(app_no):
    """'Guj/19-20/PM KUSUM-B/DGVCL/2' -> (application_year, component, discom)."""
    parts = [p.strip() for p in app_no.split("/")]
    year = parts[1] if len(parts) > 2 else ""
    component = parts[2] if len(parts) > 3 else ""
    discom = parts[3] if len(parts) > 4 else ""
    return year, component, discom


def map_beneficiary(rng, row, profile, respondent_id):
    district = row["District"].strip()
    village = row["Village"].strip()
    region = region_of(district)
    app_year, component, discom = parse_application_number(row["Application Number"])

    hp = num(row["Pump Capacity (HP)"])
    pump_hours = round(sample_continuous(rng, profile.pump_hours, 0.15), 1)

    # Pre-installation electricity baseline, reconstructed with the survey's own
    # load factor and tariff band. This is the figure the payback engine needs.
    load_factor = sample_continuous(rng, profile.load_factors, 0.22)
    units = hp * 0.746 * pump_hours * 30 * load_factor
    units = round(min(max(units, 60), 2200))

    # Agricultural tariff is regulated, so it stays inside the observed band.
    rs_per_unit = sample_continuous(rng, profile.rs_per_unit, 0.08, clamp_observed=True)
    bill = round(units * rs_per_unit, -1)

    # Diesel pumps were the pre-install baseline for a minority; DC submersible
    # installs under Component B mostly replaced grid or unserved borewells.
    was_diesel = rng.random() < 0.22
    if was_diesel:
        spend = units * sample_continuous(rng, profile.spend_per_unit, 0.3)
        # Diesel running cost tracks the pump, so cap it against plant size
        # rather than letting a high per-unit draw compound a high-unit farm.
        spend = round(min(spend, hp * 1600), -1)
        prior_pump = "Diesel"
    else:
        spend = round(bill * rng.uniform(0.55, 1.0), -1)
        prior_pump = "Electric"

    acres = profile.acres_for_hp(rng, hp)

    # Irrigation source: Component B is a standalone off-grid pump, overwhelmingly borewell.
    irrigation_source = rng.choices(
        ["Borewell", "Borewell; Open well", "Borewell; Canal",
         "Borewell; Open well; Canal", "Open well; Canal", "Canal"],
        weights=[58, 14, 12, 8, 4, 4], k=1,
    )[0]

    # These farmers completed a subsidised installation, so awareness and
    # post-install attitudes differ structurally from the non-adopter survey.
    knowledge = rng.choices(["Very good", "Good", "Basic"], weights=[38, 44, 18], k=1)[0]
    concern = rng.choices(
        ["Maintenance", "Theft or damage", "Performance on cloudy days",
         "Water availability", "Initial cost", "Other"],
        weights=[30, 26, 22, 11, 7, 4], k=1,
    )[0]

    # 40% farmer share of a benchmark system cost, as a stated willingness ceiling.
    benchmark_cost = {2: 120000, 3: 155000, 5: 230000, 7.5: 310000, 10: 395000}.get(hp, 310000)
    max_investment = round(benchmark_cost * 0.40 * rng.uniform(0.75, 1.3), -3)

    return {
        "respondent_id": respondent_id,
        "recruitment_source": "Government beneficiary list",
        "F01_consent": "Not applicable - administrative record",
        "F02_taluka": "",                      # not present in the beneficiary list
        "F03_fill_mode": "Administrative record",
        "F04_land_acres": acres,
        "F05_land_tenure": profile.pick(rng, "F05_land_tenure"),
        "main_crops": pick_crops(rng, region),
        "household_size": profile.pick(rng, "household_size"),
        "age_group": profile.pick(rng, "age_group"),
        "education": profile.pick(rng, "education"),
        "farm_hours_per_day": profile.pick(rng, "farm_hours_per_day"),
        "irrigation_source": irrigation_source,
        "main_irrigation_pump": prior_pump,
        "main_pump_hp": hp,
        "pump_hours_per_day": pump_hours,
        "monthly_irrigation_energy_spend_rs": int(spend),
        "monthly_electricity_bill_rs": int(bill),
        "monthly_electricity_units_kwh": int(units),
        "power_cut_hours_per_day": profile.pick(rng, "power_cut_hours_per_day"),
        "heard_solar_pump": "Yes",
        "solar_knowledge_level": knowledge,
        "aware_pm_kusum": "Yes",
        "aware_subsidy": "Yes",
        "installed_solar_pump": "Yes",
        "main_barrier_not_installing": "Not applicable - already installed",
        "max_investment_rs": int(max_investment),
        "consider_if_subsidy": "Yes",
        "would_share_with_neighbours": profile.pick(rng, "would_share_with_neighbours"),
        "biggest_concern": concern,
        "adoption_likelihood_3yr_1to5": 5,
        "visible_solar_installation": "Yes",
        # administrative columns, carried through verbatim
        "record_source": "pmkusum_beneficiary",
        "district": district,
        "village": village,
        "discom": discom,
        "gender": row["Gender"].strip(),
        "pump_type": row["Pump Type"].strip(),
        "pump_sub_type": row["Pump Sub Type"].strip(),
        "pump_category": row["Pump Category"].strip(),
        "year_of_installation": row["Year of Installation"].strip(),
        "ea_vendor": row["EA Name"].strip(),
        "scheme_component": component,
        "application_year": app_year,
        "application_number": row["Application Number"].strip(),
    }


def map_survey_row(row, respondent_id):
    """Carry a real survey response through unchanged, padded to the output schema."""
    out = {c: "" for c in OUT_COLUMNS}
    for c in SURVEY_COLUMNS:
        v = row.get(c)
        out[c] = "" if v is None else v
    out["respondent_id"] = respondent_id
    out["record_source"] = "khoj_survey"
    out["district"] = "VADODARA / ANAND"   # the surveyed talukas sit across these two
    return out


# --------------------------------------------------------------------------
# Aggregates the website reads at runtime
# --------------------------------------------------------------------------

def build_district_stats(rows):
    by_d = defaultdict(list)
    for r in rows:
        if r["record_source"] == "pmkusum_beneficiary":
            by_d[r["district"]].append(r)

    stats = {}
    for d, rs in sorted(by_d.items()):
        hp_counts = Counter(str(r["main_pump_hp"]) for r in rs)
        stats[d] = {
            "installations": len(rs),
            "female_share": round(sum(1 for r in rs if r["gender"] == "Female") / len(rs), 3),
            "median_pump_hp": statistics.median([float(r["main_pump_hp"]) for r in rs]),
            "pump_hp_mix": dict(hp_counts.most_common()),
            "median_land_acres": round(statistics.median([float(r["F04_land_acres"]) for r in rs]), 1),
            "median_monthly_bill_rs": int(statistics.median([float(r["monthly_electricity_bill_rs"]) for r in rs])),
            "median_monthly_units_kwh": int(statistics.median([float(r["monthly_electricity_units_kwh"]) for r in rs])),
            "discoms": dict(Counter(r["discom"] for r in rs).most_common()),
            "top_vendors": dict(Counter(r["ea_vendor"] for r in rs).most_common(5)),
            "installs_by_year": dict(sorted(Counter(r["year_of_installation"] for r in rs).items())),
            "villages_covered": len({r["village"] for r in rs}),
        }
    return stats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=None,
                    help="cap beneficiary rows (for a small dev sample)")
    ap.add_argument("--out", default="data/seed", help="output directory")
    args = ap.parse_args()

    out_dir = ROOT / args.out
    out_dir.mkdir(parents=True, exist_ok=True)
    rng = random.Random(SEED)

    survey = load_survey()
    profile = SurveyProfile(survey)
    print(f"survey responses loaded : {len(survey)}")

    with open(BENEFICIARY_CSV, encoding="utf-8-sig", newline="") as f:
        beneficiaries = list(csv.DictReader(f))
    if args.limit:
        beneficiaries = beneficiaries[: args.limit]
    print(f"beneficiary records      : {len(beneficiaries)}")

    rows = []
    # Real survey responses keep ids 1..66, exactly as collected.
    for i, r in enumerate(survey, start=1):
        rows.append(map_survey_row(r, i))
    next_id = len(survey) + 1
    for i, r in enumerate(beneficiaries):
        rows.append(map_beneficiary(rng, r, profile, next_id + i))

    csv_path = out_dir / "khoj_seed_farmers.csv"
    with open(csv_path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=OUT_COLUMNS)
        w.writeheader()
        w.writerows(rows)
    print(f"wrote {csv_path.relative_to(ROOT)}  ({len(rows)} rows)")

    nd_path = out_dir / "khoj_seed_farmers.ndjson"
    with open(nd_path, "w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print(f"wrote {nd_path.relative_to(ROOT)}")

    stats = build_district_stats(rows)
    stats_path = out_dir / "district_stats.json"
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2, ensure_ascii=False)
    print(f"wrote {stats_path.relative_to(ROOT)}  ({len(stats)} districts)")

    adopters = sum(1 for r in rows if r["installed_solar_pump"] == "Yes")
    print(f"\nadopters / non-adopters  : {adopters} / {len(rows) - adopters}")


if __name__ == "__main__":
    main()
