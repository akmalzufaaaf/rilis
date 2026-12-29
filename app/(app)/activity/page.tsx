"use client";

import EventList from "@/components/EventList";
import StateGate from "@/components/StateGate";

export default function ActivityPage() {
  return (
    <StateGate>
      {({ events, milestones }) => (
        <main className="page page-narrow">
          <h1>Activity</h1>
          <p className="lede">Everything the client, the freelancer and the agent did, newest first.</p>
          {events.length === 0 ? (
            <div className="empty">
              <h2>Nothing has happened yet</h2>
              <p>Fund a milestone and each step will be recorded here.</p>
            </div>
          ) : (
            <EventList
              events={[...events].reverse()}
              titleById={new Map(milestones.map((m) => [m.id, m.title]))}
              technical
            />
          )}
        </main>
      )}
    </StateGate>
  );
}
