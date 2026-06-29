# Risk Assessment Builder

A brandless, client-only tool for building an information security risk
register: select the assets you have, the threats relevant to each, and the
vulnerabilities relevant to each threat, score the result on a scale you
define, and export it as CSV or XLSX.

No backend, no database. Everything runs in the browser; all data lives in
`localStorage` until you clear your browser's site data.

## Catalogue source

The asset / threat / vulnerability catalogue is adapted from **ISO/IEC
27005:2018, Annexes B, C, and D** (asset identification, typical threats,
and vulnerability/threat pairings). This is guidance transcribed and
reorganized for this tool — not a verbatim reproduction of the standard.
Threat D/A/E (Deliberate/Accidental/Environmental) origin codes are applied
at the threat-*type* level rather than verified per individual threat, since
the source table's column alignment didn't survive text extraction cleanly.
See the in-app footer for the same disclosure.

## The flow

1. **`/register/assets`** — pick the assets you have, grouped by category
   (Hardware, Software, Network, Personnel, Site, Organization).
2. **`/register/threats`** — for each asset you picked, pick the threats
   ISO/IEC 27005 considers relevant to that asset's category.
3. **`/register/vulnerabilities`** — for each asset+threat pair, pick the
   vulnerabilities ISO/IEC 27005 actually pairs with that specific threat.
4. **`/register`** — "Generate risk rows" creates one row per asset ×
   selected-vulnerability combination (deduplicated against existing rows).
   Every cell is editable inline, including Asset/Threat/Vulnerability
   themselves.
5. **`/export`** — review the full register and export as CSV or XLSX, in a
   column layout meant to drop into a standard risk register.

**`/settings`** configures scoring before or during the above: Likelihood
and Impact share one scale (1–3, 1–5, or 1–10), the score formula is either
multiplication or addition, and you define your own acceptability bands
(label, color, score range). Exactly one band is marked **Acceptable** —
when a risk's score falls in it, the row's Mitigation Method locks to
*Accept*; outside it, *Reduce / Avoid / Transfer / Share* unlock.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build + type check
npm run start   # serve the production build
```

## Tech stack

- **Next.js** (App Router, TypeScript) — see `AGENTS.md`, this is a
  pre-release version with API differences from older Next.js docs/training
  data (e.g. `PageProps`/`LayoutProps` helpers).
- **Tailwind CSS v4**.
- **shadcn/ui** components — built on **Base UI** (not Radix) in this
  install. Notable API differences from the Radix-flavored shadcn most
  examples online assume: polymorphic rendering uses a `render={<Element />}`
  prop instead of `asChild`; `Button` needs `nativeButton={false}` when
  `render`-ing a non-`<button>` element (e.g. a `Link`); `Select`'s
  `onValueChange` can receive `null`; `SelectValue` needs an explicit
  children-resolver function when the option `value` isn't already the
  display label.
- **`xlsx`** — installed from SheetJS's own CDN
  (`https://cdn.sheetjs.com/...`), not the npm registry. The npm-published
  `xlsx` package has two long-unpatched advisories (prototype pollution,
  ReDoS); SheetJS only ships fixes through their own distribution channel.

## Project structure

```
app/
  page.tsx                          # landing page
  settings/page.tsx                 # scale, formula, acceptability bands
  register/
    page.tsx                        # step 4: the editable risk register table
    (wizard)/layout.tsx             # step breadcrumb shown on the 3 pages below
    (wizard)/assets/page.tsx        # step 1
    (wizard)/threats/page.tsx       # step 2
    (wizard)/vulnerabilities/page.tsx # step 3
  export/page.tsx                   # review + CSV/XLSX export
lib/
  catalogue.ts                      # ISO/IEC 27005 Annex B/C/D data + lookup helpers
  types.ts                          # RiskRow, ScoringConfig, Band, WizardState, ...
  scoring.ts                        # score/band computation, acceptable-band helpers
  app-state.tsx                     # shared state (config, rows, wizard selections),
                                     # backed by localStorage
  storage.ts                        # useLocalStorage hook
  export.ts                         # CSV/XLSX export (column layout)
components/
  ui/                                # shadcn/ui generated components
  EditableRiskTable.tsx              # the inline-editable register table
  NavBar.tsx, Footer.tsx
```

## Known limitations

- Single-session tool: there's no merge story if two people build separate
  registers and want to combine them — export and merge manually.
- If you change scale/formula/bands in Settings *after* rows already exist,
  a row's Mitigation Method only re-locks to Accept when you next edit that
  row's Likelihood or Impact, not automatically on the config change itself.
