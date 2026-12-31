# FileSure company story

A responsive, source-aware view of the fictional Tarangini Packaging Private Limited filing history.

**Live page:** https://velvety-valkyrie-7e7393.netlify.app/

## Phases

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the full work breakdown and [DATA_REVIEW.md](DATA_REVIEW.md) for the input inventory, anomalies, and handling decisions. [ARCHITECTURE.md](ARCHITECTURE.md) records the component and deployment design.

## Run locally

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

## Publish

```sh
npm run build
```

The static site is generated into `out/`. Upload that folder to Netlify Drop or deploy it from a repository with a static-site host. The site needs no runtime server or API keys.

## Upload a different company

Choose **Load filings** and select a `.json` file with a company string and filings array. Account units supported are `rupees`, `lakhs`, and `crores`. Files over 5 MB, over 10,000 filings, empty or malformed JSON, and unknown account units receive an inline error while the current story stays on screen.
# FileSure-Assignment
