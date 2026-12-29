"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Brand from "@/components/Brand";
import MoneyTrack from "@/components/MoneyTrack";
import { setRole } from "@/components/session";
import type { Role } from "@/components/demo-client";
import type { MilestoneState } from "@/lib/types";

const STEPS: { state: MilestoneState; title: string; body: string }[] = [
  {
    state: "DRAFT",
    title: "Agree on the work",
    body: "Sarah writes a brief with a checklist and a price. Nothing has been charged.",
  },
  {
    state: "AUTHORIZED",
    title: "Hold the money",
    body: "Sarah funds the milestone. The money is reserved, so Bima knows it exists before starting.",
  },
  {
    state: "ESCALATED",
    title: "Check the work",
    body: "Bima delivers. An AI agent goes through the checklist and quotes evidence for every point.",
  },
  {
    state: "RELEASED",
    title: "Release the payment",
    body: "If the work passes Sarah's rules, the money is released. If not, she decides.",
  },
];

export default function Home() {
  const router = useRouter();
  const [active, setActive] = useState(1);

  function enter(role: Role) {
    setRole(role);
    router.push("/dashboard");
  }

  return (
    <div className="landing">
      <header className="landing-head">
        <Brand />
        <button type="button" className="btn btn-on-dark" onClick={() => enter("client")}>
          Open the demo
        </button>
      </header>

      <main>
        <section className="hero">
          <h1>Nobody has to go first.</h1>
          <p>
            Freelancers worry about working unpaid. Clients worry about paying for nothing. Rilis
            holds the money, checks the work, and releases the payment when it passes.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-held" onClick={() => enter("client")}>
              Try it as the client
            </button>
            <button type="button" className="btn btn-on-dark" onClick={() => enter("freelancer")}>
              Try it as the freelancer
            </button>
          </div>
          <p className="hero-note">No sign-up. You get your own private copy, and no real money moves.</p>
        </section>

        <section className="how" aria-labelledby="how-title">
          <h2 id="how-title">Follow $200 from Sarah to Bima</h2>
          <MoneyTrack state={STEPS[active].state} amountCents={20000} />
          <ol className="how-steps">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <button type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                  <strong>{step.title}</strong>
                  <span>{step.body}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="trust">
          <h2>The AI never decides who gets paid</h2>
          <div className="trust-body">
            <p>
              It only reports what it found. Plain code works out the score and applies three rules
              the client sets: a pass score, an auto-pay limit and a budget cap.
            </p>
            <dl>
              <div>
                <dt>All three pass</dt>
                <dd>The agent pays on its own</dd>
              </div>
              <div>
                <dt>Low score or over the limit</dt>
                <dd>The client decides</dd>
              </div>
              <div>
                <dt>Over the budget cap</dt>
                <dd>Blocked, even if the client approves</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="landing-foot">
        <p>
          Holds can run on the PayPal sandbox or be simulated. Payouts to the freelancer are always
          simulated.
        </p>
        <a href="https://github.com/akmalzufaaaf/rilis">Source code on GitHub</a>
      </footer>
    </div>
  );
}
