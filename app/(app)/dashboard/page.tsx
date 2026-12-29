"use client";

import Link from "next/link";

import { useApp } from "@/components/AppProvider";
import { journeyProgress } from "@/components/JourneyStepper";
import {
  formatMoney,
  formatTime,
  type Milestone,
} from "@/components/demo-client";

const HELD_STATES = new Set(["AUTHORIZED", "DELIVERED", "VERIFIED", "ESCALATED"]);

function MilestoneCard({
  milestone,
  turnLabel,
}: {
  milestone: Milestone;
  turnLabel?: string;
}) {
  const done = journeyProgress(milestone.state);
  return (
    <Link
      href={`/milestones/${milestone.id}`}
      className="dash-card milestone-summary"
    >
      <span className="milestone-card-top">
        <span className="milestone-card-title">{milestone.title}</span>
        <span className="milestone-card-amount">
          {formatMoney(milestone.amountCents)}
        </span>
      </span>
      <span className="milestone-card-foot">
        <span className={`state-badge state-${milestone.state.toLowerCase()}`}>
          {milestone.state}
        </span>
        <span className="card-dots" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={index < done ? "card-dot dot-done" : "card-dot"}
            />
          ))}
        </span>
      </span>
      {turnLabel ? <span className="turn-label">{turnLabel}</span> : null}
      <span className="dash-card-link">View status →</span>
    </Link>
  );
}

function LoadingOrError() {
  const { loadError, retryLoad } = useApp();
  return (
    <main className="page">
      <div className="panel loading-panel">
        {loadError ? (
          <>
            <p className="alert" role="alert">
              Could not load demo state: {loadError}
            </p>
            <button type="button" className="btn primary" onClick={retryLoad}>
              Retry
            </button>
          </>
        ) : (
          <p>Loading dashboard…</p>
        )}
      </div>
    </main>
  );
}

export default function DashboardPage() {
  const { session, state } = useApp();
  if (!state) return <LoadingOrError />;

  const { project, milestones, events, ledger, verifications } = state;
  const isClient = session.role === "client";

  const releasedCents = milestones
    .filter((m) => m.state === "CAPTURED" || m.state === "RELEASED")
    .reduce((sum, m) => sum + m.amountCents, 0);
  const heldCents = milestones
    .filter((m) => HELD_STATES.has(m.state))
    .reduce((sum, m) => sum + m.amountCents, 0);
  const capPercent =
    project.budgetCapCents > 0
      ? Math.min(100, Math.round((releasedCents / project.budgetCapCents) * 100))
      : 0;

  const escalated = milestones.filter((m) => m.state === "ESCALATED");
  const toDeliver = milestones.filter((m) => m.state === "AUTHORIZED");
  const inReview = milestones.filter(
    (m) => m.state === "DELIVERED" || m.state === "VERIFIED" || m.state === "ESCALATED",
  );
  const recentEvents = [...events].slice(-5).reverse();
  const scoreByMilestone = new Map(
    verifications.map((v) => [v.milestoneId, v.score]),
  );
  const titleById = new Map(milestones.map((m) => [m.id, m.title]));

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>{isClient ? "Client dashboard" : "Freelancer dashboard"}</h1>
          <p className="muted">
            Welcome back, {session.name}. {project.title} —{" "}
            {isClient
              ? "you fund milestones and decide escalations."
              : "you deliver work and the agent releases your pay."}
          </p>
        </div>
        <span className="sandbox-badge">PayPal Sandbox</span>
      </div>

      {isClient ? (
        <section className="kpi-grid" aria-label="Money overview">
          <div className="kpi-card">
            <span className="kpi-label">On hold now</span>
            <strong className="kpi-value held">{formatMoney(heldCents)}</strong>
            <span className="muted small">Reserved by PayPal, not yet paid</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Released</span>
            <strong className="kpi-value released">{formatMoney(releasedCents)}</strong>
            <span className="muted small">Simulated payouts in the ledger</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Budget cap used</span>
            <strong className="kpi-value">
              {capPercent}
              <span className="stat-unit">%</span>
            </strong>
            <div
              className="budget-bar"
              role="progressbar"
              aria-valuenow={capPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Released amount against budget cap"
            >
              <div className="budget-bar-fill" style={{ width: `${capPercent}%` }} />
            </div>
            <span className="muted small">of {formatMoney(project.budgetCapCents)} hard cap</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Needs your decision</span>
            <strong className="kpi-value attention">{escalated.length}</strong>
            <span className="muted small">Escalated milestones waiting on you</span>
          </div>
        </section>
      ) : (
        <section className="kpi-grid" aria-label="Earnings overview">
          <div className="kpi-card">
            <span className="kpi-label">Earned</span>
            <strong className="kpi-value released">{formatMoney(releasedCents)}</strong>
            <span className="muted small">Released to you (simulated payouts)</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">In the pipeline</span>
            <strong className="kpi-value held">{formatMoney(heldCents)}</strong>
            <span className="muted small">Held by PayPal across active milestones</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">To deliver</span>
            <strong className="kpi-value attention">{toDeliver.length}</strong>
            <span className="muted small">Funded milestones waiting for your work</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">In agent review</span>
            <strong className="kpi-value attention">{inReview.length}</strong>
            <span className="muted small">Submitted — agent checks automatically</span>
          </div>
        </section>
      )}

      {isClient && escalated.length > 0 ? (
        <section aria-label="Needs your decision" className="dash-section">
          <div className="section-head">
            <h2>Needs your decision</h2>
          </div>
          <div className="dash-cards">
            {escalated.map((milestone) => (
              <MilestoneCard
                key={milestone.id}
                milestone={milestone}
                turnLabel={`Your turn: review agent score ${scoreByMilestone.get(milestone.id) ?? "—"} and decide`}
              />
            ))}
          </div>
        </section>
      ) : null}

      {!isClient && toDeliver.length > 0 ? (
        <section aria-label="Your turn to deliver" className="dash-section">
          <div className="section-head">
            <h2>Your turn to deliver</h2>
          </div>
          <div className="dash-cards">
            {toDeliver.map((milestone) => (
              <MilestoneCard
                key={milestone.id}
                milestone={milestone}
                turnLabel="Your turn: submit the deliverable — the agent checks it automatically"
              />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-label="Milestones" className="dash-section">
        <div className="section-head">
          <h2>{isClient ? "Milestones" : "My milestones"}</h2>
          <Link href="/milestones" className="text-link">
            View all →
          </Link>
        </div>
        <div className="dash-cards">
          {milestones.map((milestone) => (
            <MilestoneCard
              key={milestone.id}
              milestone={milestone}
              turnLabel={
                isClient && milestone.state === "DRAFT"
                  ? "Your turn: fund this milestone"
                  : !isClient && milestone.state === "DRAFT"
                    ? "Waiting for the client to fund"
                    : undefined
              }
            />
          ))}
        </div>
      </section>

      {!isClient ? (
        <section aria-label="My payouts" className="dash-section">
          <div className="section-head">
            <h2>My payouts</h2>
          </div>
          <div className="panel">
            {ledger.length === 0 ? (
              <p className="muted small">
                No payouts yet. When the agent releases a milestone, your
                simulated payout appears here.
              </p>
            ) : (
              <ul className="ledger-list">
                {[...ledger].reverse().map((entry) => (
                  <li key={entry.id} className="ledger-entry">
                    <span className="simulated-label">Simulated payout</span>
                    <span>
                      {formatMoney(entry.amountCents)} —{" "}
                      {titleById.get(entry.milestoneId) ?? entry.milestoneId}
                    </span>
                    <span className="muted small">
                      Status: {entry.status} · {formatTime(entry.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ) : null}

      <section aria-label="Recent activity" className="dash-section">
        <div className="section-head">
          <h2>Recent activity</h2>
          <Link href="/activity" className="text-link">
            Full audit log →
          </Link>
        </div>
        <div className="panel">
          {recentEvents.length === 0 ? (
            <p className="muted small">No events yet.</p>
          ) : (
            <ol className="event-list timeline">
              {recentEvents.map((event) => (
                <li key={event.id} className="event-entry">
                  <div className="event-head">
                    <span className={`actor-badge actor-${event.actor}`}>
                      {event.actor}
                    </span>
                    <span className="event-action">{event.action}</span>
                    <time className="muted small">{formatTime(event.createdAt)}</time>
                  </div>
                  <p className="event-detail">{event.detail}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </main>
  );
}
