"use client";

import {
  formatMoney,
  formatTime,
  type Deliverable,
  type DemoState,
  type Milestone,
  type Project,
  type Role,
  type Verification,
} from "./demo-client";
import DeliverForm, { type DeliverPayload } from "./DeliverForm";
import FundingButton from "./FundingButton";
import VerdictPanel from "./VerdictPanel";

interface MilestoneDetailProps {
  milestone: Milestone;
  project: Project;
  role: Role;
  busyKey: string | null;
  deliverable: Deliverable | undefined;
  verification: Verification | undefined;
  onDeliver: (payload: DeliverPayload) => Promise<boolean>;
  onDecide: () => Promise<boolean>;
  onApprove: () => Promise<boolean>;
  onReject: () => Promise<boolean>;
  onRerun: () => Promise<boolean>;
  onState: (state: DemoState) => void;
  onFundingError: (message: string) => void;
  onFundingPendingChange: (pending: boolean) => boolean;
}

export default function MilestoneDetail({
  milestone,
  project,
  role,
  busyKey,
  deliverable,
  verification,
  onDeliver,
  onDecide,
  onApprove,
  onReject,
  onRerun,
  onState,
  onFundingError,
  onFundingPendingChange,
}: MilestoneDetailProps) {
  const busy = busyKey !== null;
  const isClient = role === "client";
  const withinAutoPay = milestone.amountCents <= project.autoPayLimitCents;
  const showActions =
    milestone.state === "DELIVERED" ||
    milestone.state === "VERIFIED" ||
    milestone.state === "ESCALATED" ||
    milestone.state === "CAPTURED";

  return (
    <section className="panel milestone-detail" aria-label="Milestone detail">
      <div className="detail-head">
        <div>
          <h2>{milestone.title}</h2>
          <p className="muted">
            {withinAutoPay
              ? "Within the auto-pay limit — a passing check can be captured automatically."
              : "Above the auto-pay limit — even a passing check will be escalated to the client."}
          </p>
        </div>
        <div className="detail-amount">
          <span className="amount">{formatMoney(milestone.amountCents)}</span>
          <span className={`state-badge state-${milestone.state.toLowerCase()}`}>
            {milestone.state}
          </span>
        </div>
      </div>

      {milestone.state === "RELEASED" ? (
        <p className="banner success">
          Released. Capture {milestone.paypalCaptureId ?? ""} completed and a{" "}
          <strong>Simulated payout</strong> was recorded in the ledger.
        </p>
      ) : null}
      {milestone.state === "VOIDED" ? (
        <p className="banner danger-banner">
          Voided. The PayPal authorization hold was released unpaid.
        </p>
      ) : null}
      {milestone.state === "ESCALATED" ? (
        <p className="banner warning">
          Escalated to the client. Approve to capture despite the escalation,
          reject to void the hold, or adjust policy and re-run.
        </p>
      ) : null}

      <h3>Brief</h3>
      <p>{milestone.brief}</p>

      <h3>Checklist</h3>
      <ol className="checklist">
        {milestone.checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>

      {milestone.paypalOrderId ||
      milestone.paypalAuthorizationId ||
      milestone.paypalCaptureId ? (
        <div className="paypal-box">
          <h3>PayPal hold</h3>
          <dl className="id-list">
            {milestone.paypalOrderId ? (
              <div>
                <dt>Order ID</dt>
                <dd className="mono">{milestone.paypalOrderId}</dd>
              </div>
            ) : null}
            {milestone.paypalAuthorizationId ? (
              <div>
                <dt>Authorization ID</dt>
                <dd className="mono">{milestone.paypalAuthorizationId}</dd>
              </div>
            ) : null}
            {milestone.paypalCaptureId ? (
              <div>
                <dt>Capture ID</dt>
                <dd className="mono">{milestone.paypalCaptureId}</dd>
              </div>
            ) : null}
            {milestone.authorizationExpiresAt ? (
              <div>
                <dt>Authorization expires</dt>
                <dd>{formatTime(milestone.authorizationExpiresAt)}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      ) : null}

      {milestone.state === "DRAFT" && isClient ? (
        <FundingButton
          milestone={milestone}
          role={role}
          locked={busy}
          onState={onState}
          onError={onFundingError}
          onPendingChange={onFundingPendingChange}
        />
      ) : null}
      {milestone.state === "DRAFT" && !isClient ? (
        <div className="funding-box">
          <h3>Waiting for funding</h3>
          <p className="muted">
            The client has not funded this milestone yet. Once the PayPal hold
            is placed, you can submit your deliverable here.
          </p>
        </div>
      ) : null}

      {deliverable ? (
        <div className="deliverable-box">
          <h3>Latest deliverable</h3>
          <p className="muted small">Submitted {formatTime(deliverable.createdAt)}</p>
          {deliverable.note ? <p>{deliverable.note}</p> : null}
          {deliverable.link ? (
            <p className="mono small">Link: {deliverable.link}</p>
          ) : null}
          {deliverable.filename ? (
            <p className="muted small">File: {deliverable.filename}</p>
          ) : null}
          {deliverable.extractedText ? (
            <details>
              <summary>File text</summary>
              <pre className="extracted-text">{deliverable.extractedText}</pre>
            </details>
          ) : null}
        </div>
      ) : null}

      {milestone.state === "AUTHORIZED" && !isClient ? (
        <DeliverForm
          milestone={milestone}
          role={role}
          busy={busy}
          onDeliver={onDeliver}
        />
      ) : null}
      {milestone.state === "AUTHORIZED" && isClient ? (
        <div className="deliverable-box">
          <h3>Waiting for delivery</h3>
          <p className="muted">
            Funded and held by PayPal. The freelancer has not submitted a
            deliverable yet — the agent will check it automatically when it
            arrives.
          </p>
        </div>
      ) : null}

      <VerdictPanel
        verification={verification}
        passThreshold={project.passThreshold}
      />

      {showActions ? (
        <div className="action-row">
          <h3 className="action-title">Actions</h3>
          {milestone.state === "DELIVERED" ? (
            <div className="action-item">
              <button
                type="button"
                className="btn primary"
                disabled={busy}
                onClick={() => void onDecide()}
              >
                {busyKey === "decide" ? "Running agent check…" : "Run agent check"}
              </button>
              <span className="muted small">
                The agent normally checks automatically on submit — this retry
                is for a check that did not complete.
              </span>
            </div>
          ) : null}

          {isClient &&
          (milestone.state === "ESCALATED" || milestone.state === "CAPTURED") ? (
            <div className="action-item">
              <button
                type="button"
                className="btn primary"
                disabled={busy}
                onClick={() => void onApprove()}
              >
                {busyKey === "approve"
                  ? "Capturing…"
                  : milestone.state === "CAPTURED"
                    ? "Resume release"
                    : "Approve & capture"}
              </button>
            </div>
          ) : null}

          {isClient &&
          (milestone.state === "VERIFIED" || milestone.state === "ESCALATED") ? (
            <div className="action-item">
              <button
                type="button"
                className="btn danger"
                disabled={busy}
                onClick={() => void onReject()}
              >
                {busyKey === "reject" ? "Voiding…" : "Reject & void"}
              </button>
            </div>
          ) : null}

          {isClient &&
          (milestone.state === "VERIFIED" ||
            milestone.state === "ESCALATED" ||
            milestone.state === "CAPTURED") ? (
            <div className="action-item">
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={() => void onRerun()}
              >
                {busyKey === "rerun" ? "Re-running…" : "Re-run policy"}
              </button>
              <span className="muted small">
                Re-applies the current policy to the stored score.
              </span>
            </div>
          ) : null}

          {!isClient && milestone.state === "ESCALATED" ? (
            <p className="hint">
              The agent escalated this milestone. The client is reviewing it —
              no action is needed from you.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
