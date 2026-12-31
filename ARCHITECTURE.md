# Architecture

## Stack

- **Next.js App Router** for the page shell, metadata, and static export.
- **TypeScript** for the filing schema, normalized account model, and upload validation.
- **Tailwind CSS** for responsive layout and the FileSure-inspired visual system.
- **shadcn/ui** primitives for cards, badges, buttons, tabs, and alerts.
- **Recharts** for the responsive revenue/profit chart.

## Component flow

```text
app/page.tsx (server component; imports mock JSON)
  └── CompanyStory (client component)
        ├── lib/filings.ts (validation, normalization, deduplication, story model)
        ├── components/ui/* (shadcn/ui primitives)
        └── Recharts (chart controls and responsive SVG)
```

The initial route is statically generated from the fictional mock dataset. The client component owns only local interactions: switching the chart metric and loading a user-selected JSON file. The file stays in the browser; no upload API is needed.

## Domain model and decisions

`Filing` preserves source fields. `NormalizedAccount` adds rupee-denominated revenue and profit. `CompanyStoryModel` groups account and dated non-account filings into financial years and returns explicit data-quality findings.

Normalization happens before sorting, comparing, plotting, or deriving changes. Duplicate detection uses normalized dates and record identity. For each financial year, the explicitly revised Accounts filing wins; otherwise the latest filing date wins. Missing accounts remain null in chart data so Recharts breaks the line. Events without a financial year are assigned from their filing date using the Indian April–March fiscal year.

## Upload boundaries

- JSON file only, at most 5 MB.
- At most 10,000 filing records.
- Require a non-empty company name and a filings array.
- Validate individual account fields and supported units before replacing the current story.
- Keep the current data on validation failure and show a clear inline message.

## Deployment

Next is configured for static export because all required interactions run in the browser and the site needs no server-side secrets or persistent writes. Deploy the generated `out/` directory to Netlify Drop or another static host.
