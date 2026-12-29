import { describe, expect, it } from "vitest";

import { describeEvent } from "../lib/event-text";

const text = (action: string, detail: string) => describeEvent({ action, detail, actor: "agent" });

describe("describeEvent", () => {
  it("formats policy JSON as money", () => {
    expect(
      text("policy_updated", '{"budgetCapCents":100000,"autoPayLimitCents":25000,"passThreshold":80}').body,
    ).toBe("Budget cap $1,000, auto-pay limit $250, pass score 80.");
  });
  it("drops the policy snapshot from escalations", () => {
    expect(text("escalated", 'Escalated: Score 0 is below 80 Policy: {"a":1}.').body).toBe("Score 0 is below 80");
  });
  it("never presents a simulated hold as a PayPal hold", () => {
    expect(text("authorized", "Simulated hold SIM-AUTH-1; 20000 cents held.").body).toMatch(/PayPal was not contacted/);
    expect(text("authorized", "Authorized order X as authorization Y; 20000 cents held.").body).toBe(
      "PayPal is holding $200. Nobody has been paid yet.",
    );
  });
  it("falls back to the raw detail for unknown actions", () => {
    expect(text("new_thing", "raw").body).toBe("raw");
  });
});
