import { beforeEach, describe, expect, it, vi } from "vitest";

process.env.RILIS_DB_PATH = ":memory:";
delete process.env.TURSO_DATABASE_URL;

import { NextResponse } from "next/server";

import { MAX_POLICY_CENTS } from "../lib/constants";
import { getState, resetDemo } from "../lib/repo";
import { createWorkflow } from "../lib/workflow";
import { runInWorkspace, withWorkspace } from "../lib/workspace";

const A = "a".repeat(32);
const B = "b".repeat(32);

const paypal = {
  createOrder: vi.fn(),
  authorizeOrder: vi.fn(),
  captureAuthorization: vi.fn(),
  voidAuthorization: vi.fn(),
};
const verify = vi.fn(async () => ({
  provider: "fallback" as const,
  items: [],
  score: 100,
  summary: "ok",
}));
const wf = createWorkflow({ paypal, verify });
const state = (ws: string) => runInWorkspace(ws, getState);

beforeEach(async () => {
  vi.clearAllMocks();
  await runInWorkspace(A, resetDemo);
  await runInWorkspace(B, resetDemo);
});

describe("workspace isolation", () => {
  it("keeps policy, milestones and events private to each visitor", async () => {
    const [m1] = (await state(A)).milestones;
    await runInWorkspace(A, async () => {
      await wf.updatePolicy({ budgetCapCents: 5000 });
      await wf.simulateFunding(m1.id);
    });
    const a = await state(A);
    const b = await state(B);
    expect(a.project.budgetCapCents).toBe(5000);
    expect(a.milestones[0].state).toBe("AUTHORIZED");
    expect(a.events.map((e) => e.action)).toEqual(["policy_updated", "authorized"]);
    expect(b.project.budgetCapCents).toBe(100000);
    expect(b.milestones[0].state).toBe("DRAFT");
    expect(b.events).toEqual([]);
  });

  it("refuses to touch another visitor's milestone", async () => {
    const [other] = (await state(B)).milestones;
    await expect(runInWorkspace(A, () => wf.simulateFunding(other.id))).rejects.toThrow(
      /milestone not found/,
    );
  });

  it("resets only the caller's workspace", async () => {
    await runInWorkspace(B, () => wf.updatePolicy({ passThreshold: 10 }));
    await runInWorkspace(A, () => wf.resetDemoFlow());
    expect((await state(B)).project.passThreshold).toBe(10);
  });

  it("issues a cookie once and ignores malformed ones", async () => {
    const run = (cookie?: string) =>
      withWorkspace(
        new Request("http://x/", { headers: cookie ? { cookie } : {} }),
        async () => NextResponse.json({}),
      );
    expect((await run()).cookies.get("rilis_ws")?.value).toMatch(/^[a-f0-9]{32}$/);
    expect((await run(`rilis_ws=${A}`)).cookies.get("rilis_ws")).toBeUndefined();
    expect((await run("rilis_ws=../x")).cookies.get("rilis_ws")?.value).toMatch(/^[a-f0-9]{32}$/);
  });
});

describe("simulated funding", () => {
  it("captures and voids without calling PayPal", async () => {
    const [m1, m2] = (await state(A)).milestones;
    await runInWorkspace(A, async () => {
      await wf.simulateFunding(m1.id);
      await wf.submitDeliverable(m1.id, { note: "done" });
      await wf.decide(m1.id);
      await wf.simulateFunding(m2.id);
      await wf.submitDeliverable(m2.id, { note: "done" });
      await wf.decide(m2.id);
      await wf.rejectVoid(m2.id);
    });
    const after = await state(A);
    expect(after.milestones.map((m) => m.state)).toEqual(["RELEASED", "VOIDED"]);
    expect(after.milestones[0].paypalCaptureId).toMatch(/^SIM-CAP-/);
    for (const fn of Object.values(paypal)) expect(fn).not.toHaveBeenCalled();
  });
});

describe("policy limits", () => {
  it("rejects amounts above the maximum", async () => {
    await expect(
      runInWorkspace(A, () => wf.updatePolicy({ budgetCapCents: MAX_POLICY_CENTS + 1 })),
    ).rejects.toThrow(/invalid policy value/);
  });
});
