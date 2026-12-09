import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Building2, CalendarPlus, ChartPie, GraduationCap, Handshake, Landmark, Megaphone, MonitorSmartphone, Radar, Route, Sparkles, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LinkTabs } from "@/components/ui/link-tabs";
import { PageHeader } from "@/components/ui/misc";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "VEaaS" };

const TABS = [
  { value: "about", label: "About" },
  { value: "six", label: "Six pillars" },
  { value: "how", label: "How we work" },
  { value: "get", label: "What you get" },
];

const SIX: [LucideIcon, string, string][] = [
  [GraduationCap, "Education", "Programs, masterclasses and a classroom for founders and teams · The Venture School"],
  [Radar, "Intelligence", "Ecosystem mapping, market insight and impact dashboards · VW research"],
  [Megaphone, "Media & outreach", "Shows, content and distribution that put the ecosystem on the map · Outloud"],
  [Handshake, "Support", "Curated access to experts, mentors and service providers · BRICKR network"],
  [Landmark, "Capital", "Investor access and capital-formation tools · QuidQuo"],
  [Building2, "Space & community", "Desks, offices, halls and the communities that meet there · BLong communities"],
  [Sparkles, "Digital experience", "At the centre: the member app, admin system and AI agents that run every pillar"],
];
const GET: [LucideIcon, string, string][] = [
  [BookOpen, "Manual & SOPs", "How every part of the ecosystem runs, step by step"],
  [MonitorSmartphone, "Platform & operating tools", "The community platform, capital tools and dashboards to run it day to day"],
  [ChartPie, "Financial plan", "Budget, revenue model and a path to sustainability"],
  [Route, "Action plan", "A phased roadmap with milestones and the numbers to track"],
];
const STEPS = [
  ["Build", "Strategy, design, processes, platform and team, set up from day one."],
  ["Operate", "We run it with your team: first cohorts, events, programs and deals."],
  ["Transfer", "We hand over people, processes and platform, and train your team."],
  ["Support", "Ongoing advice, platform updates and access to our network."],
];

function Rows({ rows }: { rows: [LucideIcon, string, string][] }) {
  return (
    <Card>
      <ul className="flex flex-col">
        {rows.map(([Icon, title, body]) => (
          <li key={title} className="flex items-start gap-3 border-b border-line py-3 last:border-b-0">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,#8DBF2E_22%,transparent)] text-[#B4DD5E]"><Icon size={17} aria-hidden="true" /></span>
            <span className="flex min-w-0 flex-col"><b className="text-[14.5px]">{title}</b><span className="text-[13.5px] text-muted">{body}</span></span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** VEaaS: Venture Ecosystem-as-a-Service, for organisations. Overview tabs and the way to request a meeting. */
export default async function VeaasPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: raw } = await searchParams;
  const tab = TABS.some((t) => t.value === raw) ? raw! : "about";
  return (
    <div className="flex flex-col gap-4">
      <div className="house-hide"><PageHeader title="VEaaS" description="Venture Ecosystem-as-a-Service: a complete, working venture ecosystem, designed for your market or your audience." /></div>
      <LinkTabs label="VEaaS" items={TABS} value={tab} hrefFor={(v) => (v === "about" ? "/veaas" : `/veaas?tab=${v}`)} />
      {tab === "about" ? (
        <>
          <p className="text-[14.5px] text-muted">We don&apos;t sell one program or one event. We design and build the whole ecosystem with you, run it alongside your team until it works, then hand it over with the support you need.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <span className="text-[11px] font-extrabold tracking-[1.4px] text-faint uppercase">Scope A</span>
              <h2 className="text-[17px] font-extrabold">A complete market</h2>
              <p className="text-[13.5px] text-muted">An ecosystem for a country, a city or an economic zone: every stakeholder, connected and running.</p>
              <p className="text-[12.5px] text-faint">Governments · Economic zones · Development agencies</p>
            </Card>
            <Card>
              <span className="text-[11px] font-extrabold tracking-[1.4px] text-faint uppercase">Scope B</span>
              <h2 className="text-[17px] font-extrabold">A micro-ecosystem</h2>
              <p className="text-[13.5px] text-muted">An ecosystem for an enabler&apos;s cohort: its founders, mentors, investors and partners.</p>
              <p className="text-[12.5px] text-faint">Universities · Corporates · Accelerators · Funds</p>
            </Card>
          </div>
          <Card>
            <h2 className="text-[16px] font-extrabold">We run what we sell</h2>
            <p className="text-[13.5px] text-muted">Every element we offer is something VentureWeavers already operates: Outloud, The Venture School, BRICKR and Eureka. 30+ years of combined experience, 500+ ventures evaluated, 100+ advised.</p>
          </Card>
        </>
      ) : null}
      {tab === "six" ? <Rows rows={SIX} /> : null}
      {tab === "how" ? (
        <>
          <Card>
            <h2 className="text-[16px] font-extrabold">Build. Operate. Transfer. Support.</h2>
            <ol className="grid gap-3 sm:grid-cols-2">
              {STEPS.map(([t, b], i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#8DBF2E] font-display text-[14px] font-bold text-[#B4DD5E]">{i + 1}</span>
                  <span className="flex flex-col"><b className="text-[14.5px]">{t}</b><span className="text-[13.5px] text-muted">{b}</span></span>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <h2 className="text-[16px] font-extrabold">Working together</h2>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[["Build", "Setup fee"], ["Operate", "Monthly fee"], ["Platform", "Licence"], ["Support", "Package"]].map(([k, v]) => (
                <div key={k} className="flex flex-col"><dt className="text-[12px] font-bold text-faint">{k}</dt><dd className="text-[14px] font-bold">{v} · TBA</dd></div>
              ))}
            </dl>
            <p className="text-[13.5px] text-muted">Start with a pilot: one cohort, to prove the model before scaling to the full ecosystem.</p>
          </Card>
        </>
      ) : null}
      {tab === "get" ? <Rows rows={GET} /> : null}
      <Link href="/veaas/request" scroll={false} className={buttonClass("primary", "lg", "self-start")}><CalendarPlus size={16} aria-hidden="true" />Request a meeting</Link>
    </div>
  );
}
