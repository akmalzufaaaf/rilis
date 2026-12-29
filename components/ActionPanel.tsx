"use client";

import { nextStep } from "@/lib/next-step";

import { useApp } from "./AppProvider";
import DeliverForm from "./DeliverForm";
import FundingButton from "./FundingButton";
import {
  formatMoney,
  postMutation,
  type Milestone,
  type Project,
  type Verification,
} from "./demo-client";
import { PEOPLE, setRole } from "./session";

/** The one thing to do now, for whoever is looking. */
export default function ActionPanel({
  milestone,
  project,
  verification,
}: {
  milestone: Milestone;
  project: Project;
  verification: Verification | undefined;
}) {
  const app = useApp();
  const { session, busyKey } = app;
  const isClient = session.role === "client";
  const busy = busyKey !== null;
  const { state } = milestone;
  const step = nextStep(state, session.role);
  const amount = formatMoney(milestone.amountCents);
  const done = state === "RELEASED" || state === "VOIDED";
  const other = PEOPLE[isClient ? "freelancer" : "client"];

  const run = (action: string) => () =>
    void app.runMutation(action, () => postMutation(`/api/milestones/${milestone.id}/${action}`));

  const reasons: string[] = [];
  if (state === "ESCALATED" || state === "VERIFIED") {
    if (milestone.amountCents > project.autoPayLimitCents) {
      reasons.push(`${amount} is over your auto-pay limit of ${formatMoney(project.autoPayLimitCents)}.`);
    }
    if (verification && verification.score < project.passThreshold) {
      reasons.push(`The work scored ${verification.score}. It needs ${project.passThreshold}.`);
    }
  }

  return (
    <aside className={`action ${step.mine ? "is-mine" : ""}`} aria-label="Next step">
      {done ? null : <p className="eyebrow">{step.mine ? "Your turn" : "Nothing to do yet"}</p>}
      <h2>{step.text}</h2>

      {state === "DRAFT" && isClient ? (
        <>
          <p>
            {amount} is set aside, not paid.{" "}
            {milestone.amountCents <= project.autoPayLimitCents
              ? "If the work passes the check, the agent releases it for you."
              : "It's over your auto-pay limit, so you'll make the final call."}
          </p>
          <FundingButton
            milestone={milestone}
            role={session.role}
            locked={busy}
            onSimulate={run("simulate-funding")}
            simulating={busyKey === "simulate-funding"}
            onState={app.applyFundingState}
            onError={app.reportFundingError}
            onPendingChange={app.fundingPendingChange}
          />
        </>
      ) : null}

      {state === "AUTHORIZED" && !isClient ? (
        <DeliverForm
          milestone={milestone}
          busy={busy}
          onDeliver={(payload) =>
            app.runMutation("deliver", () =>
              postMutation(`/api/milestones/${milestone.id}/deliver`, { ...payload }),
            )
          }
        />
      ) : null}

      {state === "DELIVERED" ? (
        <button type="button" className="btn btn-primary" disabled={busy} onClick={run("decide")}>
          {busyKey === "decide" ? "Checking…" : "Run the check"}
        </button>
      ) : null}

      {isClient && (state === "ESCALATED" || state === "VERIFIED") ? (
        <>
          <p>The agent didn&apos;t pay this on its own:</p>
          <ul className="reasons">
            {(reasons.length ? reasons : ["The last payment attempt didn't go through."]).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {state === "ESCALATED" ? (
            <button type="button" className="btn btn-primary" disabled={busy} onClick={run("approve")}>
              {busyKey === "approve" ? "Paying…" : `Pay ${amount}`}
            </button>
          ) : null}
          <button type="button" className="btn btn-danger" disabled={busy} onClick={run("reject")}>
            {busyKey === "reject" ? "Cancelling…" : "Reject and cancel the hold"}
          </button>
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={run("rerun")}>
            {busyKey === "rerun" ? "Applying…" : "Apply the current rules again"}
          </button>
        </>
      ) : null}

      {isClient && state === "CAPTURED" ? (
        <button type="button" className="btn btn-primary" disabled={busy} onClick={run("approve")}>
          {busyKey === "approve" ? "Releasing…" : "Finish the release"}
        </button>
      ) : null}

      {state === "RELEASED" ? (
        <p>{amount} was released. The payout to Bima&apos;s account is simulated.</p>
      ) : null}
      {state === "VOIDED" ? <p>The {amount} hold was cancelled.</p> : null}

      {!step.mine && !done ? (
        <button type="button" className="btn" disabled={busy} onClick={() => setRole(other.role)}>
          Continue as {other.name}
        </button>
      ) : null}
    </aside>
  );
}
