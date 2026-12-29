"use client";

import { useState } from "react";

import { MAX_POLICY_CENTS } from "@/lib/constants";

import { formatMoney, type Project } from "./demo-client";

export interface PolicyPatch {
  budgetCapCents: number;
  autoPayLimitCents: number;
  passThreshold: number;
}

const MAX_DOLLARS = MAX_POLICY_CENTS / 100;

function moneyError(value: string): string | null {
  const n = Number(value);
  if (value.trim() === "" || !Number.isFinite(n) || n < 0) return "Enter an amount of $0 or more.";
  if (n > MAX_DOLLARS) return `The most you can set is ${formatMoney(MAX_POLICY_CENTS)}.`;
  return null;
}

function scoreError(value: string): string | null {
  const n = Number(value);
  return value.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= 100
    ? null
    : "Enter a whole number from 0 to 100.";
}

function RuleField({
  id,
  label,
  help,
  value,
  error,
  disabled,
  money,
  onChange,
}: {
  id: string;
  label: string;
  help: string;
  value: string;
  error: string | null;
  disabled: boolean;
  money?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <p id={`${id}-help`} className="muted">
        {help}
      </p>
      <div className="input-wrap">
        {money ? <span aria-hidden="true">$</span> : null}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={money ? MAX_DOLLARS : 100}
          step={money ? "any" : 1}
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Remount with a `key` when the saved policy changes. */
export default function RulesForm({
  project,
  editable,
  busy,
  onSave,
}: {
  project: Project;
  editable: boolean;
  busy: boolean;
  onSave: (patch: PolicyPatch) => Promise<boolean>;
}) {
  const [limit, setLimit] = useState(String(project.autoPayLimitCents / 100));
  const [score, setScore] = useState(String(project.passThreshold));
  const [cap, setCap] = useState(String(project.budgetCapCents / 100));
  const errors = [moneyError(limit), scoreError(score), moneyError(cap)];
  const invalid = errors.some(Boolean);
  const changed =
    Number(limit) * 100 !== project.autoPayLimitCents ||
    Number(score) !== project.passThreshold ||
    Number(cap) * 100 !== project.budgetCapCents;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || invalid) return;
    void onSave({
      autoPayLimitCents: Math.round(Number(limit) * 100),
      passThreshold: Number(score),
      budgetCapCents: Math.round(Number(cap) * 100),
    });
  }

  return (
    <form className="card rules-form" onSubmit={handleSubmit} noValidate>
      <RuleField
        id="limit"
        label="Auto-pay limit"
        help="The agent can pay a milestone on its own up to this amount."
        value={limit}
        error={errors[0]}
        disabled={!editable || busy}
        money
        onChange={setLimit}
      />
      <RuleField
        id="score"
        label="Pass score"
        help="Work must score at least this, out of 100, to be paid without a person."
        value={score}
        error={errors[1]}
        disabled={!editable || busy}
        onChange={setScore}
      />
      <RuleField
        id="cap"
        label="Budget cap"
        help="Total payments can never go over this, even with your approval."
        value={cap}
        error={errors[2]}
        disabled={!editable || busy}
        money
        onChange={setCap}
      />
      {editable ? (
        <button type="submit" className="btn btn-primary" disabled={busy || invalid || !changed}>
          {busy ? "Saving…" : changed ? "Save rules" : "Rules saved"}
        </button>
      ) : (
        <p className="note">Only the client can change the rules. Switch to Sarah to edit them.</p>
      )}
    </form>
  );
}
