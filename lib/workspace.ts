/**
 * Every visitor gets a private copy of the demo project, identified by an
 * httpOnly cookie. The active workspace travels through AsyncLocalStorage so
 * the repository and workflow signatures stay workspace-agnostic. Outside a
 * request (tests, scripts) the legacy shared "demo-project" is used.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

import type { NextResponse } from "next/server";

const COOKIE = "rilis_ws";
const WORKSPACE_ID = /^[a-f0-9]{32}$/;
const storage = new AsyncLocalStorage<string>();

export function projectIdFor(workspace: string | undefined): string {
  return workspace ? `demo-${workspace}` : "demo-project";
}

export function currentProjectId(): string {
  return projectIdFor(storage.getStore());
}

/** Seeded milestone ids are globally unique: "milestone-1" or "<ws>-milestone-1". */
export function milestoneIdFor(projectId: string, n: 1 | 2): string {
  return projectId === "demo-project"
    ? `milestone-${n}`
    : `${projectId.slice("demo-".length)}-milestone-${n}`;
}

export function runInWorkspace<T>(workspace: string, fn: () => Promise<T>): Promise<T> {
  return storage.run(workspace, fn);
}

function workspaceFromCookie(req: Request): string | null {
  const match = /(?:^|;\s*)rilis_ws=([^;]+)/.exec(req.headers.get("cookie") ?? "");
  return match && WORKSPACE_ID.test(match[1]) ? match[1] : null;
}

/** Run a route handler inside the caller's workspace, creating one if needed. */
export async function withWorkspace(
  req: Request,
  handler: () => Promise<NextResponse>,
): Promise<NextResponse> {
  const existing = workspaceFromCookie(req);
  const workspace = existing ?? randomUUID().replaceAll("-", "");
  const res = await runInWorkspace(workspace, handler);
  if (!existing) {
    res.cookies.set(COOKIE, workspace, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
  }
  return res;
}
