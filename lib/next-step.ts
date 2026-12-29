import type { MilestoneState } from "./types";

type Role = "client" | "freelancer";

/** What the viewer should do next, and whether it is their turn. */
export function nextStep(state: MilestoneState, role: Role): { mine: boolean; text: string } {
  const client = role === "client";
  switch (state) {
    case "DRAFT":
      return client
        ? { mine: true, text: "Fund this so Bima can start" }
        : { mine: false, text: "Waiting for Sarah to fund this" };
    case "AUTHORIZED":
      return client
        ? { mine: false, text: "Waiting for Bima to deliver" }
        : { mine: true, text: "The money is on hold. Deliver your work" };
    case "DELIVERED":
      return { mine: true, text: "The check did not finish. Run it again" };
    case "VERIFIED":
    case "ESCALATED":
      return client
        ? { mine: true, text: "Review the work and decide" }
        : { mine: false, text: "Waiting for Sarah to decide" };
    case "CAPTURED":
      return client
        ? { mine: true, text: "Finish releasing the payment" }
        : { mine: false, text: "Your payment is being released" };
    case "RELEASED":
      return { mine: false, text: client ? "Done. Bima has been paid" : "Done. You have been paid" };
    case "VOIDED":
      return { mine: false, text: client ? "Cancelled. You were not charged" : "Cancelled. The money went back" };
  }
}
