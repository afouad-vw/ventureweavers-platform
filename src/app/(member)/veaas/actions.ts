"use server";

import { revalidatePath } from "next/cache";
import { alertPartners } from "@/lib/email/brickr";
import { esc } from "@/lib/email/send";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { parseVeaasRequest } from "@/lib/veaas";

type Result = { ok: true; message: string } | { ok: false; error: string };

/** A signed-in member asks for a VEaaS meeting. Both partners are emailed; the team answers from Admin › Requests › VEaaS. */
export async function sendVeaasRequest(form: FormData): Promise<Result> {
  if (!supabaseConfigured) return { ok: false, error: "Not available right now." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub ? String(data.claims.sub) : null;
  if (!id) return { ok: false, error: "Sign in to send a request." };
  const parsed = parseVeaasRequest(form);
  if (!parsed.ok) return parsed;
  const v = parsed.value;
  const { error } = await supabase.from("veaas_requests").insert({ ...v, member_id: id });
  if (error) {
    if (error.message.includes("too_many_requests")) return { ok: false, error: "You've sent 3 requests today. Please try again tomorrow." };
    return { ok: false, error: "Couldn't send your request. Please try again." };
  }
  await alertPartners(`VEaaS request: ${v.organisation}`, [
    `<b>${esc(v.contact_name)}</b> (${esc(v.contact_role)}) at <b>${esc(v.organisation)}</b>, ${esc(v.country)}.`,
    `${esc(v.org_type)} · ${esc(v.scope)} · ${esc(v.timeline)}${v.elements.length ? ` · ${esc(v.elements.join(", "))}` : ""}`,
    esc(v.goal),
  ], "/requests?tab=veaas").catch(() => null);
  revalidatePath("/my-space");
  return { ok: true, message: "Thanks. We'll review it within 2 working days and send you a link to book a call with the partners." };
}
