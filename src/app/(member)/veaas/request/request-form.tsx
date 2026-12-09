"use client";

import { useState, useTransition } from "react";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ELEMENTS, ORG_TYPES, SCOPES, TIMELINES } from "@/lib/veaas";
import { sendVeaasRequest } from "../actions";

export function VeaasRequestForm({ name }: { name: string }) {
  const [orgType, setOrgType] = useState("");
  const [scope, setScope] = useState("");
  const [elements, setElements] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (done) {
    return (
      <div className="flex flex-col items-start gap-2 py-4">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-[color-mix(in_srgb,#8DBF2E_25%,transparent)] text-[#B4DD5E]"><Check size={20} aria-hidden="true" /></span>
        <h2 className="text-[17px] font-extrabold">Request received</h2>
        <p className="text-[14px] text-muted">{done}</p>
      </div>
    );
  }
  return (
    <form
      className="flex flex-col gap-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        f.set("org_type", orgType);
        f.set("scope", scope);
        f.delete("elements");
        elements.forEach((x) => f.append("elements", x));
        setError(null);
        start(async () => {
          const r = await sendVeaasRequest(f);
          if (r.ok) setDone(r.message);
          else setError(r.error);
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Your name" name="contact_name" required maxLength={120} defaultValue={name} />
        <TextField label="Role" name="contact_role" required maxLength={120} placeholder="e.g. Director of innovation" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Organisation" name="organisation" required maxLength={160} placeholder="Organisation name" />
        <TextField label="Country" name="country" required maxLength={80} placeholder="Country" />
      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-bold">Organisation type</legend>
        <div className="flex flex-wrap gap-1.5">{ORG_TYPES.map((o) => <Chip key={o} pressed={orgType === o} onClick={() => setOrgType(o)}>{o}</Chip>)}</div>
      </fieldset>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-bold">Scope</legend>
        <div className="flex flex-wrap gap-1.5">{SCOPES.map((o) => <Chip key={o} pressed={scope === o} onClick={() => setScope(o)}>{o}</Chip>)}</div>
      </fieldset>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-bold">Which elements interest you most?</legend>
        <div className="flex flex-wrap gap-1.5">
          {ELEMENTS.map((o) => (
            <Chip key={o} pressed={elements.includes(o)} onClick={() => setElements((v) => (v.includes(o) ? v.filter((x) => x !== o) : [...v, o]))}>{o}</Chip>
          ))}
        </div>
      </fieldset>
      <TextArea label="What do you want to build?" name="goal" required maxLength={2000} rows={4} placeholder="Who it's for, and what success looks like" />
      <SelectField label="When would you like to start?" name="timeline" defaultValue={TIMELINES[0]} options={TIMELINES.map((t) => ({ value: t, label: t }))} />
      {error ? <p role="alert" className="text-[13px] font-bold text-[#f08a7a]">{error}</p> : null}
      <Button type="submit" size="lg" className="self-start" disabled={pending}><Send size={16} aria-hidden="true" />{pending ? "Sending…" : "Send request"}</Button>
    </form>
  );
}
