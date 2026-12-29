"use client";

import { useRef } from "react";

import { useApp } from "@/components/AppProvider";
import { patchMutation, postMutation } from "@/components/demo-client";
import RulesForm from "@/components/RulesForm";
import StateGate from "@/components/StateGate";

export default function SettingsPage() {
  const { session, busyKey, runMutation } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const busy = busyKey !== null;

  return (
    <StateGate>
      {({ project }) => (
        <main className="page page-narrow">
          <h1>Rules</h1>
          <p className="lede">
            The agent can only pay when all three rules pass. Otherwise it asks the client.
          </p>
          <RulesForm
            key={`${project.budgetCapCents}-${project.autoPayLimitCents}-${project.passThreshold}`}
            project={project}
            editable={session.role === "client"}
            busy={busy}
            onSave={(patch) => runMutation("policy", () => patchMutation("/api/policy", { ...patch }))}
          />

          <section className="restart">
            <div>
              <h2>Restart the demo</h2>
              <p className="muted">
                Cancels any hold and puts both milestones back to the beginning. Only your copy is
                affected.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger"
              disabled={busy}
              onClick={() => dialog.current?.showModal()}
            >
              {busyKey === "reset" ? "Restarting…" : "Restart demo"}
            </button>
          </section>

          <dialog ref={dialog} className="dialog" aria-labelledby="restart-title">
            <form method="dialog">
              <h2 id="restart-title">Restart the demo?</h2>
              <p>Your milestones, deliveries and activity will be cleared.</p>
              <div className="dialog-actions">
                <button className="btn">Keep my progress</button>
                <button
                  className="btn btn-danger"
                  onClick={() => void runMutation("reset", () => postMutation("/api/reset"))}
                >
                  Restart demo
                </button>
              </div>
            </form>
          </dialog>
        </main>
      )}
    </StateGate>
  );
}
