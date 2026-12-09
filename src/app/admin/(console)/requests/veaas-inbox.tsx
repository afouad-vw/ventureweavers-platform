"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { TableBox, td, useRunner } from "@/components/admin/crud";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { Drawer } from "@/components/ui/overlay";
import { StatusPill } from "@/components/ui/tag";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/events/format";
import { VEAAS_STATUSES, type VeaasStatus } from "@/lib/veaas";
import type { VeaasRequestRow } from "@/lib/veaas-queries";
import { updateVeaasRequest } from "./veaas-actions";

type Item = VeaasRequestRow & { memberName: string };
const TONE: Record<VeaasStatus, "blue" | "ok" | "draft" | "warn"> = { new: "warn", reviewed: "blue", link_sent: "ok", closed: "draft" };
const FILTERS = [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }, { value: "all", label: "All" }] as const;

/** Admin › Requests › VEaaS: organisations asking about Venture Ecosystem-as-a-Service. */
export function VeaasInbox({ items, base, canEdit, calendly }: { items: Item[]; base: string; canEdit: boolean; calendly: string }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("open");
  const [openId, setOpenId] = useState<string | null>(null);
  const pick = (f: string, v: Item) => (f === "all" ? true : f === "closed" ? v.status === "closed" : v.status !== "closed");
  const list = useMemo(() => items.filter((v) => pick(filter, v)), [items, filter]);
  const open = items.find((v) => v.id === openId) ?? null;
  return (
    <>
      <p className="text-[13px] text-muted">Organisations asking about VEaaS from the member app. Review each one, then send a link to book a call with the partners. The member is told in their notifications and sees the link in My space › Requests.</p>
      <div className="no-scrollbar flex gap-1 overflow-x-auto">
        {FILTERS.map((f) => (
          <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)} className={cn("h-8 cursor-pointer rounded-full border px-3 text-[12.5px] font-bold whitespace-nowrap", filter === f.value ? "border-primary bg-soft text-fg" : "border-line2 text-faint hover:text-fg")}>
            {f.label} ({items.filter((v) => pick(f.value, v)).length})
          </button>
        ))}
      </div>
      <TableBox minWidth={860} head={["Organisation", "Who", "Type · scope", "Start", "Sent", "Status", ""]} empty={!list.length && (items.length ? "Nothing here." : "No VEaaS requests yet. Members send them from VEaaS › Request a meeting.")}>
        {list.map((v) => (
          <tr key={v.id} className="border-b border-line last:border-b-0 hover:bg-hover">
            <td className={td}>
              <button type="button" onClick={() => setOpenId(v.id)} className="cursor-pointer text-left font-bold hover:underline">{v.organisation}</button>
              <span className="block text-[12px] text-faint">{v.country}</span>
            </td>
            <td className={td}>
              {v.contact_name}
              <span className="block text-[12px] text-faint">{v.contact_role}</span>
              <Link href={`${base}/contacts/${v.member_id}`} className="block text-[12px] font-bold text-link hover:underline">{v.memberName}</Link>
            </td>
            <td className={`${td} text-muted`}>{v.org_type}<span className="block text-[12px]">{v.scope}</span></td>
            <td className={`${td} text-muted`}>{v.timeline}</td>
            <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(v.created_at)}</td>
            <td className={td}><StatusPill tone={TONE[v.status]}>{VEAAS_STATUSES[v.status]}</StatusPill></td>
            <td className={`${td} text-right`}><Button variant="secondary" size="sm" onClick={() => setOpenId(v.id)}>{canEdit && v.status !== "closed" ? "Review" : "Open"}</Button></td>
          </tr>
        ))}
      </TableBox>
      {open ? <VeaasDrawer key={open.id} item={open} canEdit={canEdit} calendly={calendly} onClose={() => setOpenId(null)} /> : null}
    </>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-2 last:border-b-0 sm:flex-row sm:gap-3">
      <dt className="w-[130px] shrink-0 text-[12px] font-bold text-faint">{label}</dt>
      <dd className="min-w-0 text-[13.5px] break-words whitespace-pre-line">{children || "—"}</dd>
    </div>
  );
}

function VeaasDrawer({ item: v, canEdit, calendly, onClose }: { item: Item; canEdit: boolean; calendly: string; onClose: () => void }) {
  const router = useRouter();
  const { pending, error, run } = useRunner();
  const [status, setStatus] = useState<VeaasStatus>(v.status === "new" ? "reviewed" : v.status);
  const [link, setLink] = useState(v.meeting_link ?? calendly);
  const [note, setNote] = useState(v.team_note ?? "");
  return (
    <Drawer
      open
      wide
      onClose={onClose}
      eyebrow="VEaaS request"
      title={v.organisation}
      footer={canEdit ? (
        <>
          <Button variant="secondary" disabled={pending} onClick={() => run(() => updateVeaasRequest(v.id, status, link, note), () => router.refresh())}>Save</Button>
          <Button disabled={pending || !link} onClick={() => run(() => updateVeaasRequest(v.id, "link_sent", link, note), () => { router.refresh(); onClose(); })}>{pending ? "Saving…" : "Send meeting link"}</Button>
        </>
      ) : null}
    >
      <dl className="flex flex-col">
        <Detail label="Contact">{`${v.contact_name}, ${v.contact_role}`}</Detail>
        <Detail label="Organisation">{`${v.organisation} · ${v.country}`}</Detail>
        <Detail label="Type">{v.org_type}</Detail>
        <Detail label="Scope">{v.scope}</Detail>
        <Detail label="Elements">{v.elements.join(", ")}</Detail>
        <Detail label="Start">{v.timeline}</Detail>
        <Detail label="What they want">{v.goal}</Detail>
        <Detail label="Sent">{formatDate(v.created_at)}</Detail>
      </dl>
      {canEdit ? (
        <div className="mt-4 flex flex-col gap-3">
          <SelectField label="Status" value={status} onChange={(e) => setStatus(e.target.value as VeaasStatus)} options={(Object.keys(VEAAS_STATUSES) as VeaasStatus[]).map((k) => ({ value: k, label: VEAAS_STATUSES[k] }))} />
          <TextField label="Meeting link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://calendly.com/…" hint="Your Calendly link (or any booking link). Sending it tells the member." />
          <TextArea label="Team note (only the team sees this)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
          {error ? <p role="alert" className="rounded-lg bg-bad-bg px-3 py-2 text-[13px] font-bold text-bad-fg">{error}</p> : null}
        </div>
      ) : null}
    </Drawer>
  );
}
