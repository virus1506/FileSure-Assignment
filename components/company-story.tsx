"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Building2, Check, ChevronDown, ChevronRight, CircleHelp, FileUp, Leaf, TrendingUp } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildCompanyStory, formatFilingEvent, money, validateFilingsFile, type FilingsFile, type Finding, type NormalizedAccount } from "@/lib/filings";

type Metric = "revenue" | "profit";

export default function CompanyStory({ initialData }: { initialData: FilingsFile }) {
  const [data, setData] = useState(initialData);
  const [metric, setMetric] = useState<Metric>("revenue");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const model = useMemo(() => buildCompanyStory(data), [data]);
  const accounts = model.accounts;
  const latest = accounts.at(-1);
  const first = accounts[0];
  const profitable = accounts.filter((account) => account.profit > 0).length;
  const maxRevenue = accounts.length ? Math.max(...accounts.map((account) => account.revenue)) : null;
  const best = maxRevenue === null ? null : accounts.find((account) => account.revenue === maxRevenue);
  const chartData = model.timeline.map(({ fy, account }) => ({ fy, revenue: account?.revenue ?? null, profit: account?.profit ?? null }));
  const chartValue = latest?.[metric];
  const percent = first && latest && first[metric] !== 0 ? Math.round((latest[metric] - first[metric]) / Math.abs(first[metric]) * 100) : null;

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("This file is over 5 MB. Choose a smaller filings JSON.");
      const text = await file.text();
      if (!text.trim()) throw new Error("This file is empty. Choose a JSON file with company filings.");
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { throw new Error("That file is not valid JSON. Check its punctuation and try again."); }
      const validated = validateFilingsFile(parsed);
      setData(validated);
      setLoaded(true);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The file could not be read.");
    }
  }

  return <div className="min-h-screen">
    <header className="border-b border-stone-200/80 bg-[#ffffff]">
      <div className="mx-auto flex h-[62px] w-full max-w-[1120px] items-center justify-between px-5 sm:px-8">
        <a className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-.06em] text-[#9d48aa]" href="#top" aria-label="FileSure company story home">
          <span className="grid size-[25px] place-items-center rounded-[8px] bg-[#a24eaf] text-sm font-extrabold text-white">F</span>filesure<span className="-ml-2 text-[#b55bc2]">.</span>
        </a>
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="hidden items-center gap-2 text-[9px] font-bold tracking-[.13em] text-stone-500 sm:flex"><i className="size-1.5 rounded-full bg-[#c26bcb]" />{loaded ? "LOADED FILINGS" : "SAMPLE COMPANY"}</span>
          <label className="cursor-pointer">
            <input type="file" accept="application/json,.json" className="sr-only" onChange={handleFile} aria-label="Load filings JSON" />
            <Button asChild size="sm" variant="outline"><span><FileUp className="size-3.5" /> Load filings</span></Button>
          </label>
        </div>
      </div>
    </header>

    <main id="top" className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
      <section className="story-hero pb-10 pt-10 sm:pb-12 sm:pt-14">
        <div className="eyebrow flex items-center gap-2.5"><span className="h-px w-5 bg-[#b55bc2]" /> COMPANY STORY <span className="text-stone-300">/</span> INDIA</div>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_245px] lg:items-center">
          <div>
            <h1 className="display max-w-[760px] text-[37px] font-bold leading-[1.08] text-[#1b2637] sm:text-[52px]">{model.company}</h1>
            <p className="mt-4 max-w-[650px] text-[14px] leading-6 text-[#5e6270] sm:text-[16px]">{headline(first, latest)}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1.5"><Building2 className="size-3.5 text-[#a550b3]" /> Fictional company</span>
              <span className="hidden h-3.5 w-px bg-stone-300 sm:inline-block" />
              <span>{accounts.length ? `FY ${accounts[0].fy} to ${accounts.at(-1)?.fy}` : "No accounts supplied"}</span>
              <span className="hidden h-3.5 w-px bg-stone-300 sm:inline-block" />
              <span>{model.uniqueFilings.length} unique filings reviewed</span>
            </div>
          </div>
          <div className="relative hidden overflow-hidden rounded-xl border border-[#eaddec] bg-[linear-gradient(135deg,#f2e8f5,#fff3f0)] px-5 py-4 lg:block">
            <span className="eyebrow text-[9px]">ON THE RECORD</span>
            <div className="metric-number mt-4 flex items-center gap-3 text-[26px] font-bold text-[#392540]"><span>{accounts[0]?.fy.slice(0, 4) ?? "—"}</span><ArrowRight className="size-4 text-[#bb67c4]" /><span>{accounts.at(-1)?.fy.slice(2) ?? "—"}</span></div>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#807481]"><i className="size-1.5 rounded-full bg-[#b458c1]" /> {accounts.length} account years found</div>
            <Leaf className="absolute -bottom-4 -right-3 size-20 rotate-[-24deg] text-[#ebd9ef]" strokeWidth={1} />
          </div>
        </div>
      </section>

      {error && <div className="mb-7"><div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert"><CircleHelp className="mt-0.5 size-4 shrink-0" /><div><b className="font-semibold">Could not load this file.</b><p className="mt-0.5 text-xs text-rose-800">{error} The current company story is still here.</p></div></div></div>}

      <section className="pb-11" aria-labelledby="snapshot-title">
        <div className="mb-4 flex items-end justify-between gap-4"><div><div className="eyebrow">THE SHORT VERSION</div><h2 id="snapshot-title" className="display mt-1 text-[21px] font-semibold sm:text-[25px]">A business finding its stride.</h2></div><span className="pb-1 text-right text-[10px] text-stone-500">Normalized to rupees</span></div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          <Stat label="LATEST REVENUE" value={latest ? money(latest.revenue, true) : "—"} note={latest ? `FY ${latest.fy}` : "No accounts found"} arrow="up" primary />
          <Stat label="LATEST PROFIT" value={latest ? money(latest.profit, true) : "—"} note={latest ? `FY ${latest.fy} · ${latest.profit >= 0 ? "in the black" : "loss reported"}` : "No accounts found"} arrow={latest && latest.profit >= 0 ? "up" : "down"} />
          <Stat label="BEST REVENUE YEAR" value={best ? money(best.revenue, true) : "—"} note={best ? `FY ${best.fy}` : "No accounts found"} arrow="star" />
          <Stat label="PROFITABLE YEARS" value={accounts.length ? `${profitable} / ${accounts.length}` : "—"} note={`${accounts.filter((a) => a.profit < 0).length} reported loss${accounts.filter((a) => a.profit < 0).length === 1 ? "" : "es"}`} arrow="plus" />
        </div>
      </section>

      <section className="border-t border-[#ece7ef] py-10 sm:py-12" aria-labelledby="chart-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4"><div><div className="eyebrow">THE NUMBERS, YEAR BY YEAR</div><h2 id="chart-title" className="display mt-1 text-[21px] font-semibold sm:text-[25px]">Growth, with a pause in the middle.</h2></div>
          <Tabs value={metric} onValueChange={(value) => setMetric(value as Metric)} aria-label="Choose chart metric"><TabsList><TabsTrigger value="revenue">Revenue</TabsTrigger><TabsTrigger value="profit">Profit</TabsTrigger></TabsList></Tabs>
        </div>
        <Card className="overflow-hidden border-stone-200/90 shadow-[0_8px_32px_rgba(27,47,38,.045)]">
          <CardContent className="p-4 sm:p-6">
            <div className="mb-2 flex items-end justify-between gap-4"><div><div className="eyebrow text-[9px]">{metric.toUpperCase()}</div><div className="metric-number mt-1 text-[21px] font-bold sm:text-[24px]">{chartValue === undefined ? "No data" : money(chartValue, true)}</div></div><div className="text-right text-[10px] text-stone-500">{percent === null ? "Upload accounts to see change" : `First to latest · `}<b className={percent !== null && percent >= 0 ? "text-[#a04aa9]" : "text-rose-700"}>{percent === null ? "" : `${percent > 0 ? "+" : ""}${percent}%`}</b></div></div>
            {accounts.length ? <div className="h-[220px] w-full sm:h-[265px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 9, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="#eeeaf0" />
                  <XAxis dataKey="fy" tickLine={false} axisLine={false} tickMargin={10} minTickGap={16} />
                  <YAxis tickLine={false} axisLine={false} width={53} tickFormatter={(value: number) => money(value, true)} domain={["auto", "auto"]} />
                  <Tooltip content={<ChartTooltip metric={metric} />} cursor={{ stroke: "#ddc2e4", strokeDasharray: "3 4" }} />
                  <Line type="monotone" dataKey={metric} stroke="#6e9956" strokeWidth={2.6} dot={{ r: 3.5, fill: "#fff", stroke: "#a24eaf", strokeWidth: 2 }} activeDot={{ r: 5, fill: "#8e3e9d", stroke: "#fff", strokeWidth: 2 }} connectNulls={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div> : <EmptyState title="No accounts to chart yet" detail="Load a filings JSON with Accounts records to see the revenue and profit trend." />}
            <div className="mt-2 flex items-start gap-2 border-t border-stone-100 pt-3 text-[10px] text-stone-500"><span className="mt-px grid size-3.5 shrink-0 place-items-center rounded-full border border-[#c8b3cc] text-[8px] font-bold text-[#9a50a7]">i</span><span>Missing accounts stay blank. The line breaks across a missing year; it never suggests zero or fills in an estimate.</span></div>
          </CardContent>
        </Card>
      </section>

      <section className="pb-11" aria-labelledby="timeline-title">
        <div className="mb-5 flex items-end justify-between gap-4"><div><div className="eyebrow">THE COMPANY, IN CHAPTERS</div><h2 id="timeline-title" className="display mt-1 text-[21px] font-semibold sm:text-[25px]">What changed along the way.</h2></div><span className="pb-1 text-right text-[10px] text-stone-500">By financial year</span></div>
        <div className="relative space-y-3">
          <div className="timeline-rail absolute bottom-4 left-[7px] top-3 w-px sm:left-[112px]" aria-hidden="true" />
          {model.timeline.length ? model.timeline.map((year) => <TimelineRow key={year.fy} year={year} />) : <EmptyState title="No years to show yet" detail="This file has no dated filings or account years." />}
        </div>
      </section>

      <section className="border-t border-[#ece7ef] py-10 sm:py-12" aria-labelledby="findings-title">
        <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_370px] sm:items-end"><div><div className="eyebrow">A CLOSER READ</div><h2 id="findings-title" className="display mt-1 text-[22px] font-semibold leading-tight sm:text-[26px]">What the filings don’t say<br className="hidden sm:block" /> at first glance.</h2></div><p className="max-w-[390px] text-[11px] leading-5 text-stone-500 sm:justify-self-end">Raw records can be messy. Here’s what stood out and what we did before drawing a conclusion.</p></div>
        <div className="grid gap-2.5 sm:grid-cols-2">{model.findings.length ? model.findings.map((finding, index) => <FindingCard key={finding.title} finding={finding} index={index} />) : <EmptyState title="No obvious record conflicts found" detail="This is a basic data check, not an audit." />}</div>
      </section>

      <section className="mb-8 flex items-start gap-3 rounded-xl border border-[#ebdeef] bg-[#f5edf7] px-4 py-4 sm:mb-10 sm:px-5">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#eedff1] text-[#9949a7]"><Check className="size-3.5" /></span>
        <div className="min-w-0"><div className="eyebrow text-[9px] text-[#9752a1]">A NOTE ON THE NUMBERS</div><p className="mt-1 text-[10px] leading-[1.7] text-[#6c6572] sm:text-[11px]">Amounts are converted to rupees before comparison. The latest marked revision is used when filings conflict. Missing years are left blank. Chronology issues are shown as questions, not assumed facts. This reading aid is based on fictional supplied records; it is not an audit or credit opinion.</p></div>
        <span className="ml-auto hidden shrink-0 whitespace-nowrap pl-2 text-right text-[9px] leading-4 text-[#897c8d] sm:block">Fictional data<br />for demonstration</span>
      </section>
    </main>
    <footer className="border-t border-stone-200/80 bg-[#ffffff]"><div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 text-[10px] text-stone-500 sm:px-8"><span className="font-semibold text-[#51335c]">filesure<span className="text-[#b55bc2]">.</span></span><span>Company records, made easier to read.</span><span className="sm:ml-auto">Built from fictional mock filings <span className="text-[#b15abe]">✳</span></span></div></footer>
  </div>;
}

function headline(first?: NormalizedAccount, latest?: NormalizedAccount) {
  if (!first || !latest) return "A readable view of the supplied company filings, with gaps and data issues called out.";
  return `Revenue reached ${money(latest.revenue, true)} in FY ${latest.fy}; profit moved from ${money(first.profit, true)} in FY ${first.fy} to ${money(latest.profit, true)}.`;
}

function Stat({ label, value, note, arrow, primary = false }: { label: string; value: string; note: string; arrow: "up" | "down" | "star" | "plus"; primary?: boolean }) {
  const Icon = arrow === "up" ? ArrowUpRight : arrow === "down" ? ArrowDownRight : arrow === "star" ? TrendingUp : Check;
  return <Card className={primary ? "border-[#ead9ee] bg-[#f6eef8] shadow-none" : "border-stone-200 shadow-none"}><CardContent className="relative min-h-[104px] p-3.5 sm:min-h-[122px] sm:p-[18px]"><Icon className={`absolute right-3.5 top-3.5 size-4 ${arrow === "down" ? "text-rose-600" : "text-[#a851b4]"}`} strokeWidth={1.8} /><div className="eyebrow pr-5 text-[8px] sm:text-[9px]">{label}</div><div className="metric-number mt-2 text-[21px] font-bold leading-tight sm:mt-2.5 sm:text-[25px]">{value}</div><div className="mt-1.5 text-[9px] text-stone-500 sm:text-[10px]">{note}</div></CardContent></Card>;
}

function ChartTooltip({ active, payload, label, metric }: { active?: boolean; payload?: Array<{ value?: number }>; label?: string; metric: Metric }) {
  if (!active || !payload?.length || payload[0]?.value == null) return null;
  return <div className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-[10px] shadow-lg"><div className="font-semibold text-[#4c3556]">FY {label}</div><div className="mt-1 text-stone-600">{metric === "revenue" ? "Revenue" : "Profit"}: <b className="text-stone-900">{money(payload[0].value)}</b></div></div>;
}

function TimelineRow({ year }: { year: { fy: string; account: NormalizedAccount | null; events: import("@/lib/filings").Filing[] } }) {
  const account = year.account;
  const events = year.events.map(formatFilingEvent);
  const narrative = account ? account.profit < 0 ? "A difficult year" : account.revenue >= 1_000_000_000 ? "A step up in scale" : account.profit > 0 && year.fy === "2017-18" ? "The first profitable year" : "Business keeps moving" : "No accounts filed";
  return <div className="relative grid grid-cols-[23px_1fr] gap-0 sm:grid-cols-[112px_1fr] sm:gap-7">
    <div className="relative col-start-1 row-start-1 sm:col-start-1"><span className="timeline-dot absolute left-[3px] top-[18px] size-[9px] rounded-full border-2 border-[#ad59b9] bg-[#ad59b9] sm:left-auto sm:right-[-5px]" /><span className="hidden pt-[12px] text-[13px] font-bold text-[#56445f] sm:block">FY {year.fy}</span></div>
    <Card className={`col-start-2 row-start-1 shadow-none ${!account ? "border-dashed bg-[#fbf9fc]" : ""}`}><CardContent className="p-3.5 sm:p-4">
      <div className="mb-1 flex flex-wrap items-center gap-2"><span className="text-[11px] font-bold text-[#56445f] sm:hidden">FY {year.fy}</span><h3 className="display text-[13px] font-semibold sm:text-[14px]">{narrative}</h3>{account?.source.note && /revis/i.test(String(account.source.note)) && <Badge className="text-[9px]">Revised figures</Badge>}{!account && <Badge variant="amber" className="text-[9px]">No accounts</Badge>}</div>
      {account && <p className="text-[11px] leading-[1.65] text-stone-500 sm:text-[12px]">{account.profit < 0 ? `Revenue was ${money(account.revenue, true)}; the company reported a loss of ${money(Math.abs(account.profit), true)}.` : `Revenue was ${money(account.revenue, true)} with profit of ${money(account.profit, true)}.`}</p>}
      {events.length > 0 && <div className={`mt-2.5 grid gap-1.5 ${events.length > 1 ? "sm:grid-cols-2" : ""}`}>{events.map((event, index) => <div key={`${event.title}-${index}`} className="flex gap-2 rounded-md bg-[#faf7fb] px-2.5 py-2.5"><ChevronRight className="mt-0.5 size-3.5 shrink-0 text-[#b468c0]" /><div><div className="text-[11px] font-semibold text-[#46364b]">{event.title}</div><div className="text-[10px] leading-[1.55] text-stone-500 sm:text-[11px]">{event.detail}</div></div></div>)}</div>}
      {account && <div className="mt-3 flex gap-5 border-t border-stone-100 pt-2.5"><MiniMetric label="REVENUE" value={money(account.revenue, true)} /><MiniMetric label="PROFIT" value={money(account.profit, true)} loss={account.profit < 0} /></div>}
      {!account && events.length === 0 && <p className="mt-1 text-[10px] text-stone-500">No filed event was supplied for this year.</p>}
    </CardContent></Card>
  </div>;
}

function MiniMetric({ label, value, loss = false }: { label: string; value: string; loss?: boolean }) { return <div><div className="eyebrow text-[9px]">{label}</div><div className={`metric-number mt-0.5 text-[12px] font-semibold ${loss ? "text-rose-700" : "text-[#48344d]"}`}>{value}</div></div>; }

function FindingCard({ finding, index }: { finding: Finding; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const variant = finding.tone === "green" ? "default" : finding.tone;
  return <Card className={`shadow-none transition-all duration-200 ${expanded ? "border-[#d8b7df] shadow-[0_8px_24px_rgba(126,61,140,.08)]" : "hover:border-[#dfcae5]"}`}>
    <CardContent className="p-3.5 sm:p-4">
      <div className="flex items-start gap-3">
        <Badge variant={variant} className="mt-0.5 size-6 shrink-0 justify-center rounded-md p-0 text-[9px]">{String(index + 1).padStart(2, "0")}</Badge>
        <div className="min-w-0 flex-1">
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className="group flex w-full items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a24eaf] focus-visible:ring-offset-2">
            <span className="display text-[11px] font-semibold sm:text-[12px]">{finding.title}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[9px] font-medium text-[#94529e]">{expanded ? "Hide filing details" : "Filing details"}<ChevronDown className={`size-3.5 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} aria-hidden="true" /></span>
          </button>
          <p className="mt-1.5 text-[10px] leading-[1.6] text-stone-500">{finding.detail}</p>
          {expanded && finding.evidence && <div className="mt-3 grid gap-1.5 border-t border-stone-100 pt-2.5 sm:grid-cols-2">{finding.evidence.map((item, itemIndex) => <div key={`${item.label}-${itemIndex}`} className="min-w-0 rounded-md bg-[#faf7fb] px-2.5 py-2"><div className="eyebrow text-[8px]">{item.label}</div><div className="mt-0.5 break-words text-[10px] font-medium text-[#493b50]">{item.value}</div></div>)}</div>}
        </div>
      </div>
    </CardContent>
  </Card>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) { return <div className="flex flex-col gap-1 rounded-lg border border-dashed border-stone-300 bg-[#fbf9fc] px-4 py-5 text-[10px] text-stone-500"><b className="text-[12px] font-semibold text-[#493b50]">{title}</b><span>{detail}</span></div>; }
