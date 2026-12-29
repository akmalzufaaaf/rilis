import { SIMULATED_PREFIX } from "./constants";

/** Turns raw audit rows into sentences a person can read. */

interface EventInput {
  action: string;
  detail: string;
  actor: string;
}

export type EventTone = "neutral" | "held" | "released" | "danger";

export interface EventText {
  title: string;
  body: string;
  tone: EventTone;
}

const money = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function policyText(json: string): string {
  try {
    const p = JSON.parse(json) as Record<string, number>;
    return `Budget cap ${money(p.budgetCapCents)}, auto-pay limit ${money(p.autoPayLimitCents)}, pass score ${p.passThreshold}.`;
  } catch {
    return "";
  }
}

export function describeEvent({ action, detail }: EventInput): EventText {
  const cents = /(\d+) cents/.exec(detail);
  const amount = cents ? money(Number(cents[1])) : "The payment";
  const simulated = detail.includes(SIMULATED_PREFIX);
  switch (action) {
    case "order_created":
      return { title: "Checkout started", body: `A PayPal order for ${amount} was created.`, tone: "neutral" };
    case "authorized":
      return {
        title: "Payment on hold",
        body: simulated
          ? `${amount} is on a simulated hold. PayPal was not contacted.`
          : `PayPal is holding ${amount}. Nobody has been paid yet.`,
        tone: "held",
      };
    case "delivered":
      return { title: "Work delivered", body: "The freelancer submitted their work.", tone: "neutral" };
    case "verified": {
      const match = /score (\d+): ([\s\S]*)/.exec(detail);
      return {
        title: match ? `Agent scored the work ${match[1]}` : "Agent checked the work",
        body: match ? match[2] : detail,
        tone: "neutral",
      };
    }
    case "escalated":
      return {
        title: "Sent to the client to decide",
        body: detail
          .replace(/^Escalated: /, "")
          .replace(/ ?Policy: \{[\s\S]*$/, "")
          .replace(/(\d+) cents/g, (_, c: string) => money(Number(c))),
        tone: "held",
      };
    case "captured":
      return { title: "Payment captured", body: `${amount} was taken from the hold.`, tone: "released" };
    case "released":
      return { title: "Money released", body: `${amount} was released to the freelancer (simulated payout).`, tone: "released" };
    case "voided":
      return { title: "Hold cancelled", body: "The money went back to the client. Nobody was charged.", tone: "danger" };
    case "policy_updated":
      return { title: "Rules changed", body: policyText(detail), tone: "neutral" };
    case "policy_rerun":
      return {
        title: "Rules applied again",
        body: detail.includes("ESCALATE") ? "The result was the same: the client decides." : "The payment now passes the rules.",
        tone: "neutral",
      };
    case "demo_reset":
      return { title: "Demo restarted", body: "Both milestones are back to the beginning.", tone: "neutral" };
    case "capture_blocked":
      return { title: "Payment blocked", body: "Paying this would go over the project's budget cap.", tone: "danger" };
    case "order_failed":
    case "authorize_failed":
      return { title: "Funding failed", body: "PayPal did not place the hold. Nothing was charged.", tone: "danger" };
    case "capture_failed":
      return { title: "Payment did not go through", body: "The money has not reached the freelancer yet.", tone: "danger" };
    case "void_failed":
      return { title: "Could not cancel the hold", body: "PayPal did not cancel it. Try again.", tone: "danger" };
    default:
      return { title: action.replaceAll("_", " "), body: detail, tone: "neutral" };
  }
}
