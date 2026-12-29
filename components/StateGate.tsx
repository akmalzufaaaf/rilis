"use client";

import type { ReactNode } from "react";

import { useApp } from "./AppProvider";
import type { DemoState } from "./demo-client";

/** Renders children once demo data is loaded; handles loading and failure. */
export default function StateGate({ children }: { children: (state: DemoState) => ReactNode }) {
  const { state, loadError, retryLoad } = useApp();
  if (state) return children(state);
  return (
    <main className="page">
      {loadError ? (
        <div className="card">
          <h1>We couldn&apos;t load your project</h1>
          <p className="muted">{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={retryLoad}>
            Try again
          </button>
        </div>
      ) : (
        <div aria-busy="true">
          <p className="visually-hidden">Loading</p>
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
      )}
    </main>
  );
}
