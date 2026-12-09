import "server-only";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import type { VeaasStatus } from "@/lib/veaas";

export type VeaasRequestRow = {
  id: string; member_id: string; contact_name: string; contact_role: string; organisation: string; country: string;
  org_type: string; scope: string; elements: string[]; goal: string; timeline: string; status: VeaasStatus;
  meeting_link: string | null; team_note: string | null; reviewed_at: string | null; created_at: string;
};
const COLS = "id, member_id, contact_name, contact_role, organisation, country, org_type, scope, elements, goal, timeline, status, meeting_link, team_note, reviewed_at, created_at";

/** The signed-in member's VEaaS requests (row level security keeps it to their own). */
export async function myVeaasRequests(): Promise<VeaasRequestRow[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createClient();
  const { data: c } = await supabase.auth.getClaims();
  if (!c?.claims?.sub) return [];
  const { data } = await supabase.from("veaas_requests").select(COLS).eq("member_id", String(c.claims.sub)).order("created_at", { ascending: false }).limit(50);
  return (data ?? []) as VeaasRequestRow[];
}

/** Every VEaaS request, for staff with Requests (view). */
export async function allVeaasRequests(status?: VeaasStatus): Promise<VeaasRequestRow[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createClient();
  let q = supabase.from("veaas_requests").select(COLS).order("created_at", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  return (data ?? []) as VeaasRequestRow[];
}
