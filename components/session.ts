import type { Role } from "./demo-client";

export interface SessionUser {
  role: Role;
  name: string;
  job: string;
  location: string;
}

const SESSION_KEY = "rilis-session";

/** The two seeded people. A visitor can switch between them at any time. */
export const PEOPLE: Record<Role, SessionUser> = {
  client: { role: "client", name: "Sarah", job: "Client", location: "Austin, US" },
  freelancer: { role: "freelancer", name: "Bima", job: "Freelancer", location: "Yogyakarta, ID" },
};

const listeners = new Set<() => void>();

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The stored role, or null when nobody has been picked yet. */
export function getRole(): Role | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    const role = raw ? (JSON.parse(raw) as { role?: unknown }).role : null;
    return role === "client" || role === "freelancer" ? role : null;
  } catch {
    return null; // blocked or corrupted storage counts as signed out
  }
}

export function setRole(role: Role): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ role }));
  listeners.forEach((listener) => listener());
}

export function clearRole(): void {
  window.localStorage.removeItem(SESSION_KEY);
  listeners.forEach((listener) => listener());
}
