import type { MilestoneState } from "@/lib/types";

import { formatMoney } from "./demo-client";

type Tone = "idle" | "held" | "released" | "returned";

export const STATE_INFO: Record<MilestoneState, { label: string; tone: Tone; position: 0 | 1 | 2 }> = {
  DRAFT: { label: "Not funded", tone: "idle", position: 0 },
  AUTHORIZED: { label: "On hold", tone: "held", position: 1 },
  DELIVERED: { label: "Being checked", tone: "held", position: 1 },
  VERIFIED: { label: "Checked", tone: "held", position: 1 },
  ESCALATED: { label: "Client decides", tone: "held", position: 1 },
  CAPTURED: { label: "Payment captured", tone: "released", position: 2 },
  RELEASED: { label: "Paid", tone: "released", position: 2 },
  VOIDED: { label: "Cancelled", tone: "returned", position: 0 },
};

export function StateTag({ state }: { state: MilestoneState }) {
  const { label, tone } = STATE_INFO[state];
  return <span className={`tag tag-${tone}`}>{label}</span>;
}

const STOPS = [
  { name: "Client", note: "Sarah" },
  { name: "On hold", note: "Reserved, not paid" },
  { name: "Freelancer", note: "Bima" },
];

/** Shows where the money is right now: with the client, on hold, or paid out. */
export default function MoneyTrack({
  state,
  amountCents,
}: {
  state: MilestoneState;
  amountCents: number;
}) {
  const { position, tone } = STATE_INFO[state];
  const amount = formatMoney(amountCents);
  return (
    <div className={`track track-${tone}`} data-position={position}>
      <p className="visually-hidden">
        {amount} is {["with the client", "on hold", "with the freelancer"][position]}.
      </p>
      <div className="track-lane" aria-hidden="true">
        <span className="track-fill" />
        <span className="track-token">{amount}</span>
      </div>
      <ol className="track-stops" aria-hidden="true">
        {STOPS.map((stop, i) => (
          <li key={stop.name} className={i === position ? "is-here" : undefined}>
            <strong>{stop.name}</strong>
            <span>{stop.note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
