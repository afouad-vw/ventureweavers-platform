/** VEaaS (Venture Ecosystem-as-a-Service): choices for the meeting request form. The database checks the same lists. */

export const ORG_TYPES = ["Government", "Economic zone or agency", "University", "Corporate", "Accelerator or fund", "Other"] as const;
export const SCOPES = ["A complete market", "A micro-ecosystem", "Not sure yet"] as const;
export const ELEMENTS = ["Education", "Intelligence", "Media & outreach", "Support", "Capital", "Space & community"] as const;
export const TIMELINES = ["In the next 3 months", "In 3–6 months", "Later this year", "Just exploring"] as const;
export const VEAAS_STATUSES = { new: "New", reviewed: "Reviewed", link_sent: "Meeting link sent", closed: "Closed" } as const;
export type VeaasStatus = keyof typeof VEAAS_STATUSES;

export type VeaasRequestInput = {
  contact_name: string; contact_role: string; organisation: string; country: string;
  org_type: string; scope: string; elements: string[]; goal: string; timeline: string;
};

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** Reads and checks the form. */
export function parseVeaasRequest(form: FormData): { ok: true; value: VeaasRequestInput } | { ok: false; error: string } {
  const v: VeaasRequestInput = {
    contact_name: clean(form.get("contact_name"), 120),
    contact_role: clean(form.get("contact_role"), 120),
    organisation: clean(form.get("organisation"), 160),
    country: clean(form.get("country"), 80),
    org_type: clean(form.get("org_type"), 60),
    scope: clean(form.get("scope"), 60),
    elements: form.getAll("elements").map((e) => String(e)).filter((e, i, a) => (ELEMENTS as readonly string[]).includes(e) && a.indexOf(e) === i),
    goal: String(form.get("goal") ?? "").trim().slice(0, 2000),
    timeline: clean(form.get("timeline"), 40),
  };
  if (!v.contact_name || !v.contact_role) return { ok: false, error: "Add your name and role." };
  if (!v.organisation || !v.country) return { ok: false, error: "Add your organisation and country." };
  if (!(ORG_TYPES as readonly string[]).includes(v.org_type)) return { ok: false, error: "Choose your organisation type." };
  if (!(SCOPES as readonly string[]).includes(v.scope)) return { ok: false, error: "Choose a scope." };
  if (!v.goal) return { ok: false, error: "Tell us what you want to build." };
  if (!(TIMELINES as readonly string[]).includes(v.timeline)) return { ok: false, error: "Choose when you'd like to start." };
  return { ok: true, value: v };
}
