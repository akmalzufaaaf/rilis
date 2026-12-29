"use client";

import Link from "next/link";

import { useApp } from "@/components/AppProvider";
import EventList from "@/components/EventList";
import MoneyTrack, { STATE_INFO, StateTag } from "@/components/MoneyTrack";
import StateGate from "@/components/StateGate";
import { formatMoney, type Milestone } from "@/components/demo-client";
import { nextStep } from "@/lib/next-step";

const total = (milestones: Milestone[]) => milestones.reduce((sum, m) => sum + m.amountCents, 0);

export default function DashboardPage() {
  const { session } = useApp();
  const isClient = session.role === "client";

  return (
    <StateGate>
      {({ project, milestones, events }) => {
        const at = (tone: string) => milestones.filter((m) => STATE_INFO[m.state].tone === tone);
        const paid = total(at("released"));
        return (
          <main className="page">
            <p className="eyebrow">{project.title}</p>
            <h1>{isClient ? "Your milestones" : "Your work"}</h1>

            <dl className="totals">
              <div>
                <dt>On hold</dt>
                <dd>{formatMoney(total(at("held")))}</dd>
              </div>
              <div>
                <dt>{isClient ? "Paid to Bima" : "Paid to you"}</dt>
                <dd>{formatMoney(paid)}</dd>
              </div>
              <div>
                <dt>Left in the budget</dt>
                <dd>{formatMoney(Math.max(0, project.budgetCapCents - paid))}</dd>
              </div>
            </dl>

            <ul className="milestones">
              {milestones.map((milestone) => {
                const step = nextStep(milestone.state, session.role);
                return (
                  <li key={milestone.id}>
                    <Link href={`/milestones/${milestone.id}`} className="milestone">
                      <span className="milestone-head">
                        <strong>{milestone.title}</strong>
                        <StateTag state={milestone.state} />
                      </span>
                      <MoneyTrack state={milestone.state} amountCents={milestone.amountCents} />
                      <span className={step.mine ? "milestone-step is-mine" : "milestone-step"}>
                        {step.mine ? <b>Your turn</b> : null}
                        {step.text}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {events.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>Latest activity</h2>
                  <Link href="/activity">See all</Link>
                </div>
                <EventList
                  events={events.slice(-3).reverse()}
                  titleById={new Map(milestones.map((m) => [m.id, m.title]))}
                />
              </section>
            ) : null}
          </main>
        );
      }}
    </StateGate>
  );
}
