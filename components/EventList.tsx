import { describeEvent } from "@/lib/event-text";

import { formatTime, type AgentEvent } from "./demo-client";

const WHO: Record<string, string> = {
  client: "Sarah",
  freelancer: "Bima",
  agent: "Agent",
  system: "System",
};

export default function EventList({
  events,
  titleById,
  technical = false,
}: {
  events: AgentEvent[];
  titleById: Map<string, string>;
  technical?: boolean;
}) {
  return (
    <ol className="events">
      {events.map((event) => {
        const text = describeEvent(event);
        const milestone = event.milestoneId ? titleById.get(event.milestoneId) : null;
        return (
          <li key={event.id} className={`event event-${text.tone}`}>
            <p className="event-title">{text.title}</p>
            <p className="event-meta">
              {[WHO[event.actor] ?? event.actor, milestone, formatTime(event.createdAt)]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="event-body">{text.body}</p>
            {technical ? (
              <details>
                <summary>Raw record</summary>
                <p className="mono">
                  {event.action}: {event.detail}
                </p>
              </details>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
