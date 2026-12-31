export type Filing = {
  id?: string;
  form: string;
  filed?: string;
  financial_year?: string | null;
  unit?: string;
  revenue?: number;
  profit?: number;
  revenue_inr?: number;
  profit_inr?: number;
  note?: string;
  [key: string]: unknown;
};

export type FilingsFile = { company: string; filings: Filing[]; note?: string };
export type NormalizedAccount = {
  fy: string;
  revenue: number;
  profit: number;
  source: Filing;
};
export type TimelineYear = {
  fy: string;
  account: NormalizedAccount | null;
  events: Filing[];
};
export type Finding = {
  title: string;
  detail: string;
  tone: "amber" | "rose" | "green" | "blue";
  evidence?: Array<{ label: string; value: string }>;
};
export type CompanyStoryModel = {
  company: string;
  uniqueFilings: Filing[];
  accounts: NormalizedAccount[];
  timeline: TimelineYear[];
  findings: Finding[];
  duplicatesRemoved: number;
};

const UNIT_FACTOR: Record<string, number> = {
  rupee: 1, rupees: 1, inr: 1,
  lakh: 100_000, lakhs: 100_000,
  crore: 10_000_000, crores: 10_000_000,
};

function parseDate(raw?: string): Date | null {
  if (!raw) return null;
  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
  const dmy = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) return new Date(+dmy[3], +dmy[2] - 1, +dmy[1]);
  return null;
}

function isoDate(raw?: string) {
  const date = parseDate(raw);
  return date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` : (raw ?? "");
}

function fiscalYearFromDate(raw?: string): string | null {
  const date = parseDate(raw);
  if (!date) return null;
  const start = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

function normalizedAmounts(filing: Filing): { revenue: number; profit: number } | null {
  if (Number.isFinite(filing.revenue_inr) && Number.isFinite(filing.profit_inr)) {
    return { revenue: filing.revenue_inr!, profit: filing.profit_inr! };
  }
  const factor = UNIT_FACTOR[String(filing.unit ?? "").toLowerCase()];
  if (!factor || !Number.isFinite(filing.revenue) || !Number.isFinite(filing.profit)) return null;
  return { revenue: filing.revenue! * factor, profit: filing.profit! * factor };
}

function normalizedSignature(f: Filing) {
  return JSON.stringify([f.id ?? "", f.form.toLowerCase().trim(), isoDate(f.filed), f.financial_year ?? "", f.revenue ?? f.revenue_inr ?? "", f.profit ?? f.profit_inr ?? "", f.unit?.toLowerCase() ?? "", f.note ?? ""]);
}

function yearStart(fy: string) { return Number(fy.slice(0, 4)) || 9999; }
function money(n: number, compact = false) {
  const sign = n < 0 ? "−" : "";
  const abs = Math.abs(n);
  if (compact && abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} cr`;
  if (compact && abs >= 100_000) return `${sign}₹${(abs / 100_000).toLocaleString("en-IN", { maximumFractionDigits: 1 })} L`;
  return `${sign}₹${abs.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}
export { money };

export function validateFilingsFile(value: unknown): FilingsFile {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Choose a JSON object with a company and filings list.");
  const data = value as Record<string, unknown>;
  if (typeof data.company !== "string" || !data.company.trim()) throw new Error("The company name is missing.");
  if (!Array.isArray(data.filings)) throw new Error("The JSON needs a filings array.");
  if (data.filings.length === 0) throw new Error("The filings list is empty. Add at least one filing record.");
  if (data.filings.length > 10_000) throw new Error("This file has over 10,000 filings. Narrow it to the company records you need.");
  const filings = data.filings as unknown[];
  for (const item of filings) {
    if (!item || typeof item !== "object" || typeof (item as Record<string, unknown>).form !== "string") throw new Error("Every filing must be an object with a form name.");
    const f = item as Filing;
    if (f.form.toLowerCase() !== "accounts" || !f.financial_year) continue;
    if (!normalizedAmounts(f)) throw new Error(`Accounts filing ${f.id ?? "without an ID"} has missing figures or an unsupported unit. Use rupees, lakhs, or crores.`);
  }
  return { ...data, company: data.company.trim(), filings: filings as Filing[] } as FilingsFile;
}

export function buildCompanyStory(input: FilingsFile): CompanyStoryModel {
  const seen = new Set<string>();
  const uniqueFilings = input.filings.filter((f) => {
    const sig = normalizedSignature(f);
    if (seen.has(sig)) return false;
    seen.add(sig);
    return true;
  });
  const rawAccounts = uniqueFilings.filter((f) => f.form.toLowerCase() === "accounts" && f.financial_year);
  const selected = new Map<string, Filing>();
  for (const f of rawAccounts) {
    const prior = selected.get(f.financial_year!);
    const revised = /revis/i.test(String(f.note ?? ""));
    const priorRevised = prior && /revis/i.test(String(prior.note ?? ""));
    if (!prior || (revised && !priorRevised) || (revised === priorRevised && isoDate(f.filed) > isoDate(prior.filed))) selected.set(f.financial_year!, f);
  }
  const accounts = [...selected.entries()].flatMap(([fy, source]) => {
    const amount = normalizedAmounts(source);
    return amount ? [{ fy, ...amount, source }] : [];
  }).sort((a, b) => yearStart(a.fy) - yearStart(b.fy));
  const accountByYear = new Map(accounts.map((a) => [a.fy, a]));
  const accountYears = accounts.map((a) => yearStart(a.fy)).filter((y) => y < 9999);
  const allYears = accountYears.length
    ? Array.from({ length: Math.min(30, Math.max(...accountYears) - Math.min(...accountYears) + 1) }, (_, i) => Math.min(...accountYears) + i)
    : [];
  const eventFinancialYear = (f: Filing) => f.financial_year || fiscalYearFromDate(f.filed);
  const eventYears = uniqueFilings.filter((f) => f.form.toLowerCase() !== "accounts").map(eventFinancialYear).filter((fy): fy is string => !!fy);
  const timelineYears = [...new Set([...allYears, ...eventYears.map(yearStart)])].sort((a, b) => a - b);
  const timeline = timelineYears.map((start) => {
    const fy = `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
    return {
      fy,
      account: accountByYear.get(fy) ?? null,
      events: uniqueFilings.filter((f) => f.form.toLowerCase() !== "accounts" && eventFinancialYear(f) === fy).sort((a, b) => isoDate(a.filed).localeCompare(isoDate(b.filed))),
    };
  });
  const findings = makeFindings(uniqueFilings, accounts, input.filings);
  return { company: input.company, uniqueFilings, accounts, timeline, findings, duplicatesRemoved: input.filings.length - uniqueFilings.length };
}

function makeFindings(filings: Filing[], accounts: NormalizedAccount[], rawFilings: Filing[]): Finding[] {
  const findings: Finding[] = [];
  const evidenceFor = (...records: Filing[]) => records.flatMap((record) => [
    { label: "Financial year", value: record.financial_year || fiscalYearFromDate(record.filed) || "Not supplied" },
    { label: "Filing ID", value: record.id || "Not supplied" },
    { label: "Filed date", value: record.filed ? (parseDate(record.filed)?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) ?? record.filed) : "Not supplied" },
  ]);
  const units = [...new Set(filings.filter((f) => f.form.toLowerCase() === "accounts").map((f) => f.unit).filter(Boolean))];
  if (units.length > 1) {
    const examples = units.map((unit) => filings.find((f) => f.form.toLowerCase() === "accounts" && f.unit === unit)).filter((f): f is Filing => !!f);
    findings.push({ title: "Different units, one comparable trend", detail: `Accounts use ${units.join(", ")}. Every figure is converted to rupees before charting so the unit change does not look like business growth.`, tone: "amber", evidence: examples.flatMap((record) => [...evidenceFor(record), { label: "Reported unit", value: String(record.unit) }]) });
  }
  const sigs = new Set<string>();
  const duplicate = rawFilings.find((f) => { const key = normalizedSignature(f); if (sigs.has(key)) return true; sigs.add(key); return false; });
  if (duplicate) {
    const matches = rawFilings.filter((record) => normalizedSignature(record) === normalizedSignature(duplicate));
    findings.push({ title: "A filing is listed twice", detail: `${duplicate.id ?? "A record"} has two date formats for the same filing. The normalized date and matching values identify it as one record.`, tone: "blue", evidence: [
      { label: "Financial year", value: duplicate.financial_year || "Not supplied" },
      { label: "Filing ID", value: duplicate.id || "Not supplied" },
      { label: "Filed dates", value: matches.map((record) => record.filed || "Not supplied").join(" · ") },
      { label: "Handling", value: "Counted once after date normalization" },
    ] });
  }
  const revised = filings.find((f) => f.form.toLowerCase() === "accounts" && /revis/i.test(String(f.note ?? "")));
  if (revised) {
    const original = filings.find((f) => f.form.toLowerCase() === "accounts" && f.financial_year === revised.financial_year && f.id !== revised.id);
    findings.push({ title: "Revised accounts replace the first version", detail: `FY ${revised.financial_year} is represented by its later filing marked “Revised.” The original stays out of the trend to avoid double-counting.`, tone: "green", evidence: [
      ...(original ? evidenceFor(original).map((item) => ({ ...item, label: `Original · ${item.label}` })) : []),
      ...evidenceFor(revised).map((item) => ({ ...item, label: `Selected revision · ${item.label}` })),
      { label: "Revision note", value: String(revised.note) },
    ] });
  }
  const years = accounts.map((a) => yearStart(a.fy));
  if (years.length > 1) {
    const missing = Array.from({ length: Math.max(...years) - Math.min(...years) + 1 }, (_, i) => Math.min(...years) + i).filter((year) => !years.includes(year));
    if (missing.length) findings.push({ title: "A year is missing from accounts", detail: `No Accounts filing was supplied for ${missing.map((y) => `${y}-${String((y + 1) % 100).padStart(2, "0")}`).join(", ")}. The chart leaves a gap and the timeline still shows any dated events in that period.`, tone: "amber", evidence: missing.map((year) => ({ label: "Financial year", value: `${year}-${String((year + 1) % 100).padStart(2, "0")}` })).flatMap((item) => [item, { label: "Accounts filing", value: "Not supplied" }]) });
  }
  const dipIndex = accounts.findIndex((a, i) => i > 0 && i < accounts.length - 1 && accounts[i - 1].revenue / a.revenue > 10 && accounts[i + 1].revenue / a.revenue > 10);
  if (dipIndex > -1) {
    const prior = accounts[dipIndex - 1], dip = accounts[dipIndex], next = accounts[dipIndex + 1];
    findings.push({ title: "A steep fall, then a steep rebound", detail: `Revenue moves from ${money(prior.revenue, true)} in FY ${prior.fy} to ${money(dip.revenue, true)} in FY ${dip.fy}, then ${money(next.revenue, true)} the following year. Values stay as filed; review the source documents before relying on this swing.`, tone: "rose", evidence: [prior, dip, next].flatMap((account) => [
      { label: `FY ${account.fy} · Filing ID`, value: account.source.id || "Not supplied" },
      { label: `FY ${account.fy} · Filed`, value: account.source.filed ? (parseDate(account.source.filed)?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) ?? account.source.filed) : "Not supplied" },
      { label: `FY ${account.fy} · Revenue`, value: money(account.revenue, true) },
    ]) });
  }
  const loanRegistered = filings.find((f) => /loan registered/i.test(f.form));
  const loanRepaid = filings.find((f) => /loan repaid/i.test(f.form) && (!loanRegistered || f.lender === loanRegistered.lender));
  if (loanRegistered && loanRepaid && isoDate(loanRepaid.filed) < isoDate(loanRegistered.filed)) findings.push({ title: "Loan dates appear reversed", detail: `A ${money(Number(loanRegistered.amount_inr ?? loanRepaid.amount_inr ?? 0), true)} repayment predates a matching registration for ${String(loanRegistered.lender ?? "the lender")}. Both filings remain visible; confirm the dates at source.`, tone: "rose", evidence: [
    ...evidenceFor(loanRepaid).map((item) => ({ ...item, label: `Repayment · ${item.label}` })),
    ...evidenceFor(loanRegistered).map((item) => ({ ...item, label: `Registration · ${item.label}` })),
    { label: "Lender", value: String(loanRegistered.lender ?? "Not supplied") },
    { label: "Amount", value: money(Number(loanRegistered.amount_inr ?? loanRepaid.amount_inr ?? 0), true) },
  ] });
  return findings;
}

export function formatFilingEvent(filing: Filing) {
  const form = filing.form.toLowerCase();
  const filed = parseDate(filing.filed)?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const dateNote = filed ? `Filed ${filed}.` : "Filing date not supplied.";
  if (form === "incorporation") return { title: "The company is incorporated", detail: `Started with ${Array.isArray(filing.directors) ? filing.directors.join(" and ") : "its founding directors"}. ${dateNote}` };
  if (form === "annual return") return { title: "Annual return filed", detail: `${String(filing.shareholders ?? "—")} shareholders reported. ${dateNote}` };
  if (form === "share allotment") return { title: "New shares allotted", detail: `${Number(filing.shares ?? 0).toLocaleString("en-IN")} shares; ${money(Number(filing.raised_inr ?? 0))} raised. ${dateNote}` };
  if (form === "loan registered") return { title: "Loan registered", detail: `${String(filing.lender ?? "Lender not listed")} · ${money(Number(filing.amount_inr ?? 0))}. ${dateNote}` };
  if (form === "loan repaid") return { title: "Loan marked repaid", detail: `${String(filing.lender ?? "Lender not listed")} · ${money(Number(filing.amount_inr ?? 0))}. ${dateNote}` };
  if (form === "director joined") return { title: `${String(filing.name ?? "A director")} joined`, detail: `Director appointment filed. ${dateNote}` };
  if (form === "director left") return { title: `${String(filing.name ?? "A director")} left`, detail: `Director departure filed. ${dateNote}` };
  return { title: filing.form, detail: dateNote };
}
