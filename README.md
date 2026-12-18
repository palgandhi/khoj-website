# KHOJ — solar scheme advisor for farmers

A farmer signs in, enters their land and pump details, and gets back: whether a solar
pump makes sense, what it costs after subsidy, roughly when it pays back, and where to
apply in their state. Gujarat first, built so other states are a config file away.

End-semester project. Not a government website, and it cannot submit applications.

## Status

| Phase | | |
|---|---|---|
| 1 | Seed dataset | ✅ done |
| 2 | Scaffold, auth, Firestore rules | ✅ done |
| 3 | Farm detail form | ✅ done |
| 4 | Rules engine + payback math | ✅ done |
| 5 | Dashboard | ✅ done |
| 6 | AI explanation layer | ✅ done |
| 7 | Scheme guide pages | ✅ done |
| 8 | Polish, disclaimers, demo profiles | |

## Running it

```bash
npm install
cp .env.example .env.local     # then fill in your Firebase values
npm run dev
```

The app runs without Firebase configured — the login page shows a setup notice naming
the missing variables instead of crashing. Everything else works, because the district
data is static.

### Firebase setup

There is **no file to download** for a web app — that is only for Android
(`google-services.json`) and iOS (`GoogleService-Info.plist`). Copy the values from the
config snippet in **Project settings → Your apps → Web** into `.env.local`.

Having the config is not enough; the two services must also be turned on:

1. **Authentication → Get started** → enable **Email/Password** and **Google**.
   Skipping this gives `auth/configuration-not-found` on every sign-in attempt.
   Phone/OTP needs billing enabled, so it is deliberately not used here.
2. **Firestore Database → Create database** → production mode, region `asia-south1`.
3. Deploy the rules, otherwise production mode denies every read and write:

```bash
npx firebase login
npx firebase use khoj-farmer
npx firebase deploy --only firestore:rules
```

4. For deployment, add the same `NEXT_PUBLIC_FIREBASE_*` variables in Vercel, and add
   your Vercel domain under **Authentication → Settings → Authorised domains**.

The `NEXT_PUBLIC_FIREBASE_*` values are public by design. They identify the project;
they authorise nothing. `firestore.rules` is the access boundary.

## Architecture

**The rules engine decides, the model explains.** Eligibility, subsidy and payback are
computed in plain TypeScript — deterministic, testable, auditable. The AI layer only
turns that structured result into readable text. A government-facing tool cannot
hallucinate a subsidy figure, and the demo still works if the model call fails.

**Reference data is static, Firestore holds only user data.** The district statistics
are 19 KB of JSON in the repo, served from the CDN at zero database cost. This is also
a practical necessity: seeding all 22,858 rows into Firestore would need 22,858 writes
against a 20,000/day free-tier limit.

```
users/{uid}                    one document per farmer
users/{uid}/farm/current       the farm detail form
users/{uid}/assessments/{id}   saved recommendations, append-only
```

**Route protection is client-side by design.** Firebase keeps its session in IndexedDB
rather than a cookie, so server middleware cannot read it. `RouteGuard` is a UX guard;
the real boundary is `firestore.rules`, which refuses to serve one farmer's data to
another regardless of what the UI does.

## The data

Two real datasets, unified into one schema:

| Source | Rows | Who | Adopted? |
|---|---|---|---|
| KHOJ survey | 66 | Farmers surveyed across 6 talukas in Vadodara/Anand | No |
| PM-KUSUM beneficiary list | 22,792 | Real Component-B installations, 32 districts | Yes |

Complementary populations, not duplicates: one explains why farmers don't adopt, the
other shows what adoption looks like. Rebuild the seed output with:

```bash
pip install openpyxl
npm run seed:build
```

Real attributes carry through untouched. Fields the beneficiary list never collected
are derived from relationships measured in the survey itself. **Per-column provenance
is in [`data/seed/DATA_DICTIONARY.md`](data/seed/DATA_DICTIONARY.md)** — read it before
putting any figure in front of a reader.

> Installation records are real PM-KUSUM beneficiary data; farm and consumption
> attributes for those records are modelled from the KHOJ survey (n=66).

That line belongs on any chart built from this data.

## Layout

```
src/app/                  routes — (app)/ is the signed-in group
src/components/auth/      login form, route guard, user menu
src/components/ui/        button, notice, spinner
src/lib/firebase/         config, lazy client singletons, auth context
src/lib/data/             district statistics accessor
data/seed/                generated dataset + data dictionary
scripts/                  seed builder
firestore.rules           the access boundary
```

## Scope: PM-KUSUM only

The app covers **PM-KUSUM and nothing else**, across all three components:

- **Component A** — a 500 kW to 2 MW solar plant on barren or fallow land, with the
  power sold to the DISCOM. Nothing to do with irrigation.
- **Component B** — a new standalone off-grid solar pump, for diesel users and farms
  with no reliable supply.
- **Component C** — solar panels added to an existing grid-connected electric pump,
  with surplus exported.

### The March 2027 date

The most common misunderstanding about this scheme, and the app says so on every
component page: **31 March 2027 does not reopen applications.** It is the completion
deadline for projects already sanctioned — those with a PPA or notice to proceed
issued on or before 31 December 2025. Financial closure for Components A and C was
separately extended to 31 December 2026 (MNRE office memorandum, 25 November 2026),
and MNRE has stated there will be no extension beyond 31 March 2027. The next
application window depends on PM-KUSUM 2.0, which has not yet gone to Cabinet.

Dates live in `src/lib/schemes/status.ts`. Re-check them before each submission.

## Limits

KHOJ does not submit applications — it guides farmers to their state nodal agency
(GEDA in Gujarat). All figures are indicative estimates, labelled as such.

**Never pay a registration fee for PM-KUSUM.** Official scheme sites end in `.gov.in`
or `.nic.in`.
