import { describe, expect, it } from "vitest";
import { parseVeaasRequest } from "./veaas";

const form = (o: Record<string, string | string[]>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) (Array.isArray(v) ? v : [v]).forEach((x) => f.append(k, x));
  return f;
};
const good = { contact_name: "Mona", contact_role: "Director", organisation: "Nile University", country: "Egypt", org_type: "University", scope: "A micro-ecosystem", goal: "A founder ecosystem", timeline: "Just exploring" };

describe("parseVeaasRequest", () => {
  it("accepts a complete request and keeps only known elements once", () => {
    const r = parseVeaasRequest(form({ ...good, elements: ["Education", "Capital", "Education", "Teleport"] }));
    expect(r.ok && r.value.elements).toEqual(["Education", "Capital"]);
  });
  it("refuses unknown choices and missing details", () => {
    expect(parseVeaasRequest(form({ ...good, org_type: "Spaceship" })).ok).toBe(false);
    expect(parseVeaasRequest(form({ ...good, scope: "" })).ok).toBe(false);
    expect(parseVeaasRequest(form({ ...good, goal: " " })).ok).toBe(false);
    expect(parseVeaasRequest(form({ ...good, organisation: "" })).ok).toBe(false);
  });
});
