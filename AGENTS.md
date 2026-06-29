<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# This is NOT the shadcn/ui you know either

This install's shadcn/ui components are built on **Base UI**, not Radix.
Before editing or adding any `components/ui/*` file, check the corresponding
type in `node_modules/@base-ui/react/*` — don't assume Radix's API surface
from training data or from online shadcn examples. Concretely:

- Polymorphic rendering: use `render={<Element />}` instead of `asChild`.
  When `render`-ing something other than a native `<button>` (e.g. a
  `next/link` `Link`), also pass `nativeButton={false}` on the `Button` —
  without it, Base UI logs a console error and the element loses proper
  semantics.
- `Select`'s `onValueChange` can be called with `value: string | null` (not
  just `string`) — guard against `null` or TypeScript's build-time check
  will fail.
- `SelectValue` does **not** automatically show the matched `SelectItem`'s
  children as display text the way Radix's does. If the option `value`
  differs from its display label, pass a children-resolver function:
  `<SelectValue>{(value) => labelFor(value)}</SelectValue>`. Forgetting this
  silently displays the raw id/value instead of the label — it won't error,
  so it's easy to miss without actually looking at a screenshot.
- `Checkbox`'s `onCheckedChange` is a plain `boolean`, same as Radix.

When in doubt, read the actual `.d.ts` file for the primitive before wiring
up a new page — this caught three real bugs during development (see git
history / conversation log), none of which surfaced as build errors.

## Project-specific context

This app is a standalone ISO/IEC 27005-informed risk register builder — see
`README.md` for the user-facing flow, data model, and file map. Key things
an agent should know before changing logic:

- **Acceptable band invariant**: exactly one `Band` in `ScoringConfig.bands`
  should have `acceptable: true` at a time. Use
  `scoring.ts#withSingleAcceptableBand` to enforce this when adding any new
  UI that lets a user toggle it — don't hand-roll the toggle logic.
- **Mitigation Method lock**: `EditableRiskTable`'s `patch()` re-locks
  `mitigationMethod` to `"Accept"` only when `likelihood` or `impact`
  changes on that specific row. It does not retroactively re-lock existing
  rows if `ScoringConfig.bands` changes elsewhere (e.g. in Settings) — this
  is a known, documented gap in the README, not an oversight to silently
  fix without flagging it.
- **Catalogue data is static**, hand-transcribed in `lib/catalogue.ts` from
  ISO/IEC 27005:2018 Annexes B–D. Don't regenerate or "clean up" this file
  without cross-checking against the standard text — the asset/threat/
  vulnerability relationships (which vulnerability pairs with which threat,
  which threats apply to which asset category) are load-bearing for the
  wizard's filtering logic in `register/(wizard)/*`.
- **`xlsx` is intentionally installed from SheetJS's CDN**, not npm — see
  README's Tech Stack section. Don't "fix" this back to a plain
  `npm install xlsx` during a routine dependency bump without re-checking
  whether the npm-published version's known CVEs are still unpatched.
