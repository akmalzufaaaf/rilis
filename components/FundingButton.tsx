"use client";

import { useEffect, useRef, useState } from "react";
import { loadScript, type PayPalButtonsComponent } from "@paypal/paypal-js";

import {
  authorizePayPalOrder,
  createPayPalOrder,
  type DemoState,
  type Milestone,
  type Role,
} from "./demo-client";

interface FundingButtonProps {
  milestone: Milestone;
  role: Role;
  /** True while the page-level mutation lock is held (any mutation). */
  locked: boolean;
  /** Places a labelled hold without PayPal, for visitors with no sandbox login. */
  onSimulate: () => void;
  simulating: boolean;
  onState: (state: DemoState) => void;
  onError: (message: string) => void;
  /** Reports in-flight create/authorize calls; returns false when busy. */
  onPendingChange: (pending: boolean) => boolean;
}

function messageOf(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object") {
    const message = (err as { message?: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  return "PayPal checkout failed. Please try again.";
}

export default function FundingButton({
  milestone,
  role,
  locked,
  onSimulate,
  simulating,
  onState,
  onError,
  onPendingChange,
}: FundingButtonProps) {
  // Build-time value when present (local dev / Render); otherwise fetched
  // from /api/config at runtime so hosts whose env only exists at runtime
  // (Docker, Hugging Face Spaces) still get the public Client ID.
  const [clientId, setClientId] = useState<string | null | undefined>(
    () => process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim() || undefined,
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonsRef = useRef<PayPalButtonsComponent | null>(null);
  const onStateRef = useRef(onState);
  const onErrorRef = useRef(onError);
  const onPendingChangeRef = useRef(onPendingChange);
  const lockedRef = useRef(locked);

  useEffect(() => {
    onStateRef.current = onState;
    onErrorRef.current = onError;
    onPendingChangeRef.current = onPendingChange;
    lockedRef.current = locked;
  }, [onState, onError, onPendingChange, locked]);

  useEffect(() => {
    if (clientId !== undefined) return;
    let cancelled = false;
    fetch("/api/config")
      .then((res) => res.json() as Promise<{ paypalClientId?: unknown }>)
      .then((data) => {
        if (cancelled) return;
        setClientId(
          typeof data.paypalClientId === "string" && data.paypalClientId
            ? data.paypalClientId
            : null,
        );
      })
      .catch(() => {
        if (!cancelled) setClientId(null);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId || role !== "client" || milestone.state !== "DRAFT") {
      return;
    }
    let cancelled = false;
    const container = containerRef.current;

    loadScript({
      clientId,
      intent: "authorize",
      currency: "USD",
    })
      .then((paypal) => {
        if (cancelled || !paypal?.Buttons || !container) return;
        const buttons = paypal.Buttons({
          style: { layout: "vertical", label: "paypal" },
          createOrder: async () => {
            setError(null);
            // The PayPal iframe cannot be disabled, so guard here: never
            // start (or apply state from) a funding call while another
            // mutation owns the page lock.
            if (lockedRef.current || !onPendingChangeRef.current(true)) {
              const message =
                "Another action is in progress. Wait for it to finish before funding.";
              setError(message);
              onErrorRef.current(message);
              throw new Error(message);
            }
            setPending(true);
            try {
              const { orderId, state } = await createPayPalOrder(milestone.id);
              onStateRef.current(state);
              return orderId;
            } catch (err) {
              const message = messageOf(err);
              setError(message);
              onErrorRef.current(message);
              throw err;
            } finally {
              setPending(false);
              onPendingChangeRef.current(false);
            }
          },
          onApprove: async (data) => {
            setError(null);
            if (lockedRef.current || !onPendingChangeRef.current(true)) {
              const message =
                "Another action is in progress. Wait for it to finish before funding.";
              setError(message);
              onErrorRef.current(message);
              throw new Error(message);
            }
            setPending(true);
            try {
              const state = await authorizePayPalOrder(milestone.id, data.orderID);
              onStateRef.current(state);
            } catch (err) {
              const message = messageOf(err);
              setError(message);
              onErrorRef.current(message);
              throw err;
            } finally {
              setPending(false);
              onPendingChangeRef.current(false);
            }
          },
          onError: (err) => {
            const message = messageOf(err);
            setError(message);
            onErrorRef.current(message);
          },
        });
        buttonsRef.current = buttons;
        container.innerHTML = "";
        return buttons.render(container);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = messageOf(err);
        setError(message);
        onErrorRef.current(message);
      });

    return () => {
      cancelled = true;
      const buttons = buttonsRef.current;
      buttonsRef.current = null;
      if (buttons) {
        buttons.close().catch(() => undefined);
      }
      if (container) container.innerHTML = "";
    };
  }, [clientId, milestone.id, milestone.state, role]);

  if (milestone.state !== "DRAFT") return null;

  return (
    <div className="funding">
      <button type="button" className="btn btn-primary" disabled={locked} onClick={onSimulate}>
        {simulating ? "Placing the hold…" : "Try it with a simulated hold"}
      </button>
      {clientId ? (
        <>
          <p className="divider">or use a PayPal sandbox account</p>
          <div ref={containerRef} className="paypal-buttons" />
        </>
      ) : null}
      {pending ? <p className="muted">Waiting for PayPal…</p> : null}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="muted">This is a demo. No real money moves either way.</p>
    </div>
  );
}
