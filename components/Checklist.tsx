import type { Verification } from "./demo-client";
import { FailIcon, PassIcon, UnclearIcon } from "./icons";

const VERDICT = {
  pass: { Icon: PassIcon, label: "Done" },
  fail: { Icon: FailIcon, label: "Missing" },
  unclear: { Icon: UnclearIcon, label: "Unclear" },
};

/** The brief's requirements, with the agent's verdict on each once checked. */
export default function Checklist({
  checklist,
  verification,
  passThreshold,
}: {
  checklist: string[];
  verification: Verification | undefined;
  passThreshold: number;
}) {
  if (!verification) {
    return (
      <section>
        <h2>What the agent will check</h2>
        <ol className="checks">
          {checklist.map((item) => (
            <li key={item} className="check">
              <span className="check-mark" aria-hidden="true" />
              <p>{item}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const passed = verification.score >= passThreshold;
  return (
    <section>
      <h2>What the agent found</h2>
      <div className={`score ${passed ? "score-pass" : "score-below"}`}>
        <div className="score-line">
          <strong>{verification.score}</strong>
          <span>
            {passed ? "Passes" : "Below"} the score of {passThreshold} it needs
          </span>
        </div>
        <div className="score-bar" aria-hidden="true">
          <span style={{ width: `${verification.score}%` }} />
          <i style={{ left: `${passThreshold}%` }} />
        </div>
      </div>
      <ul className="checks">
        {verification.items.map((item, i) => {
          const { Icon, label } = VERDICT[item.verdict];
          return (
            <li key={`${i}-${item.requirement}`} className={`check check-${item.verdict}`}>
              <span className="check-mark">
                <Icon />
              </span>
              <div>
                <p>{item.requirement}</p>
                <p className="muted">
                  <b>{label}.</b> {item.evidence}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="muted">
        {verification.provider === "llm"
          ? "Checked by an AI model. Code works out the score, and your rules decide the payment."
          : "Checked by keyword matching, because no AI model is available right now."}
      </p>
    </section>
  );
}
