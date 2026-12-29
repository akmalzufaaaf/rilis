"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useApp } from "./AppProvider";
import Brand from "./Brand";
import { ActivityIcon, OverviewIcon, RulesIcon } from "./icons";
import { PEOPLE, setRole } from "./session";

const NAV = [
  { href: "/dashboard", match: ["/dashboard", "/milestones"], label: "Milestones", Icon: OverviewIcon },
  { href: "/activity", match: ["/activity"], label: "Activity", Icon: ActivityIcon },
  { href: "/settings", match: ["/settings"], label: "Rules", Icon: RulesIcon },
];

function NavLinks() {
  const pathname = usePathname();
  return NAV.map(({ href, match, label, Icon }) => (
    <Link
      key={href}
      href={href}
      className="nav-link"
      aria-current={match.some((m) => pathname.startsWith(m)) ? "page" : undefined}
    >
      <Icon />
      {label}
    </Link>
  ));
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { session, busyKey, actionError, clearActionError } = useApp();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" aria-label="Rilis home">
            <Brand />
          </Link>
          <nav className="topnav" aria-label="Main">
            <NavLinks />
          </nav>
          <div className="role-switch" role="group" aria-label="Whose side are you on?">
            {Object.values(PEOPLE).map((person) => (
              <button
                key={person.role}
                type="button"
                aria-pressed={session.role === person.role}
                disabled={busyKey !== null}
                onClick={() => setRole(person.role)}
              >
                {person.name}
                <span>{person.job}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {actionError ? (
        <div className="alert alert-global" role="alert">
          <span>{actionError}</span>
          <button type="button" className="btn btn-quiet" onClick={clearActionError}>
            Dismiss
          </button>
        </div>
      ) : null}

      {children}

      <nav className="bottomnav" aria-label="Main">
        <NavLinks />
      </nav>
    </>
  );
}
