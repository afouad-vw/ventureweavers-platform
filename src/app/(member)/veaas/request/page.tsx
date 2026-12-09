import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { requireMember } from "@/lib/auth/guards";
import { VeaasRequestForm } from "./request-form";

export const metadata: Metadata = { title: "Request a meeting · VEaaS" };

export default async function VeaasRequestPage() {
  const member = await requireMember("/veaas/request");
  return (
    <div className="flex flex-col gap-4">
      <div className="house-hide">
        <PageHeader title="Request a meeting" description="Tell us about your organisation and what you want to build. We review every request and send you a link to book a call." />
      </div>
      <Card className="max-w-[760px]">
        <VeaasRequestForm name={member.name ?? ""} />
      </Card>
    </div>
  );
}
