# FileSure company story — delivery phases

## Phase 1 — Inventory and read the source data

- Read all 19 supplied filing records and identify annual accounts and non-financial events.
- Treat the entity as fictional, as stated in the source file.
- Build the story around financial years, not filing arrival order.

**Output:** `filings.json` and the source findings in `DATA_REVIEW.md`.

## Phase 2 — Resolve data quality issues transparently

- Normalize accounts reported in rupees, lakhs, and crores to rupees.
- Collapse the S1081 duplicate after normalizing its two date formats.
- Keep the latest FY 2021–22 accounts marked “Revised.”
- Preserve FY 2020–21 as a visible gap.
- Preserve the loan registration and repayment dates, calling out that repayment predates registration.
- Keep FY 2023–24’s low revenue as filed and flag its sharp fall and rebound for source review.

**Output:** typed normalization and validation rules in `lib/filings.ts`.

## Phase 3 — Plan the system architecture

- Use Next.js App Router and TypeScript.
- Render the initial company story from the supplied local JSON.
- Keep data normalization and story derivation in a pure domain module.
- Put chart interaction and JSON upload in a client component.
- Use Tailwind CSS with shadcn/ui primitives for consistent cards, badges, controls, and alerts.
- Use Recharts for responsive revenue and profit charts.

**Output:** `ARCHITECTURE.md` and the `app/`, `components/`, and `lib/` layout.

## Phase 4 — Build and shape the experience

- Lead with a plain-language company summary and compact financial snapshot.
- Show a selectable revenue/profit trend and a year-by-year narrative.
- Explain data handling beside the findings and in a short methodology note.
- Support narrow phone layouts, keyboard access, and visible empty, malformed, oversized, and unsupported upload states.
- Keep the FileSure reference’s search-first tone, restrained green palette, dense company facts, and source-minded data presentation.

**Output:** the responsive assignment page and JSON upload flow.

## Phase 5 — Build, publish, and review

- Install dependencies from the package manifest.
- Run a production build and inspect desktop and phone layouts.
- Publish the build to the existing free host and verify its public URL.

**Output:** a persistent public deployment and final review notes.

## Current state

- Phases 1–4 are implemented. The production build created a static export in `out/`.
- Phase 5 is complete: the static export is live on Netlify at https://velvety-valkyrie-7e7393.netlify.app/ and the public page was opened to confirm the rendered company story.
