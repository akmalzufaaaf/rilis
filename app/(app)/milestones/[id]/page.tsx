"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { useApp } from "@/components/AppProvider";
import ActionPanel from "@/components/ActionPanel";
import Checklist from "@/components/Checklist";
import MoneyTrack, { StateTag } from "@/components/MoneyTrack";
import StateGate from "@/components/StateGate";
import { formatTime } from "@/components/demo-client";
import { BackIcon } from "@/components/icons";

/** Only web links are clickable; anything else a visitor typed stays text. */
function isWebLink(link: string): boolean {
  return /^https?:\/\//i.test(link);
}

export default function MilestonePage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useApp();

  return (
    <StateGate>
      {(state) => {
        const milestone = state.milestones.find((m) => m.id === id);
        if (!milestone) {
          return (
            <main className="page page-narrow">
              <h1>That milestone isn&apos;t in your project</h1>
              <p className="lede">The link may belong to someone else&apos;s copy of the demo.</p>
              <Link href="/dashboard" className="btn btn-primary">
                See your milestones
              </Link>
            </main>
          );
        }
        const mine = <T extends { milestoneId: string }>(rows: T[]) =>
          rows.filter((row) => row.milestoneId === milestone.id).at(-1);
        const deliverable = mine(state.deliverables);
        const verification = mine(state.verifications);
        const references = [
          ["Order", milestone.paypalOrderId],
          ["Hold", milestone.paypalAuthorizationId],
          ["Capture", milestone.paypalCaptureId],
        ].filter(([, value]) => value);

        return (
          <main className="page">
            <Link href="/dashboard" className="back">
              <BackIcon />
              Milestones
            </Link>
            <div className="title-row">
              <h1>{milestone.title}</h1>
              <StateTag state={milestone.state} />
            </div>

            <div className="hero-track">
              <MoneyTrack state={milestone.state} amountCents={milestone.amountCents} />
            </div>

            <div className="detail">
              <ActionPanel
                key={`${milestone.state}-${session.role}`}
                milestone={milestone}
                project={state.project}
                verification={verification}
              />

              <div className="detail-main">
                <Checklist
                  checklist={milestone.checklist}
                  verification={verification}
                  passThreshold={state.project.passThreshold}
                />

                {deliverable ? (
                  <section>
                    <h2>What Bima delivered</h2>
                    <p className="muted">{formatTime(deliverable.createdAt)}</p>
                    {deliverable.note ? <p className="prose">{deliverable.note}</p> : null}
                    {deliverable.link ? (
                      <p className="wrap">
                        {isWebLink(deliverable.link) ? (
                          <a href={deliverable.link} target="_blank" rel="noreferrer noopener">
                            {deliverable.link}
                          </a>
                        ) : (
                          deliverable.link
                        )}
                      </p>
                    ) : null}
                    {deliverable.extractedText ? (
                      <details>
                        <summary>{deliverable.filename ?? "Attached text"}</summary>
                        <pre>{deliverable.extractedText}</pre>
                      </details>
                    ) : null}
                  </section>
                ) : null}

                <section>
                  <h2>The brief</h2>
                  <p className="prose">{milestone.brief}</p>
                </section>

                {references.length > 0 ? (
                  <details>
                    <summary>Payment references</summary>
                    <dl className="refs">
                      {references.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd className="mono">{value}</dd>
                        </div>
                      ))}
                      {milestone.authorizationExpiresAt ? (
                        <div>
                          <dt>Hold expires</dt>
                          <dd>{formatTime(milestone.authorizationExpiresAt)}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </details>
                ) : null}
              </div>
            </div>
          </main>
        );
      }}
    </StateGate>
  );
}
