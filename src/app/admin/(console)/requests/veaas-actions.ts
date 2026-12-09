"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { VEAAS_STATUSES, type VeaasStatus } from "@/lib/veaas";

type Result = { ok: true; message?: string } | { ok: false; error: string };
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Move a VEaaS request on, with an optional meeting link and team note. The member is told in their bell. */
export async function updateVeaasRequest(id: string, status: VeaasStatus, link: string, note: string): Promise<Result> {
  await requireAdmin("requests.manage");
  if (!ID.test(id) || !(status in VEAAS_STATUSES)) return { ok: false, error: "Unknown request." };
  const url = link.trim();
  if (url && !/^https:\/\/[^\s<>"]+$/.test(url)) return { ok: false, error: "The meeting link must start with https://" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_veaas_update", { p_id: id, p_status: status, p_link: url || null, p_note: note.trim().slice(0, 2000) || null });
  if (error) return { ok: false, error: error.message.includes("link_needed") ? "Add the meeting link first." : "Couldn't save. Please try again." };
  revalidatePath("/admin/requests", "layout");
  revalidatePath("/my-space");
  return { ok: true, message: status === "link_sent" ? "Link sent. The member is told in their notifications." : "Saved" };
}
