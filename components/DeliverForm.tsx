"use client";

import { useState } from "react";

import { MILESTONE2_SAMPLE_DELIVERABLE_NOTE, SAMPLE_DELIVERABLE_NOTE } from "@/lib/constants";

import type { Milestone } from "./demo-client";

export interface DeliverPayload {
  note: string;
  link: string | null;
  filename: string | null;
  extractedText: string;
}

const MAX_FILE_BYTES = 200_000;

export default function DeliverForm({
  milestone,
  busy,
  onDeliver,
}: {
  milestone: Milestone;
  busy: boolean;
  onDeliver: (payload: DeliverPayload) => Promise<boolean>;
}) {
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function useSample() {
    // The two seeded milestones have different checklists, so different samples.
    const isBrandKit = milestone.id.endsWith("milestone-2");
    setNote(isBrandKit ? MILESTONE2_SAMPLE_DELIVERABLE_NOTE : SAMPLE_DELIVERABLE_NOTE);
    setLink(`https://example.com/${isBrandKit ? "full-brand-kit" : "primary-logo-concepts"}`);
    setError(null);
  }

  async function pickFile(picked: File | undefined) {
    if (!picked) return;
    if (picked.size > MAX_FILE_BYTES) {
      setError("That file is too big. Use a text file under 200 KB.");
      return;
    }
    setFile({ name: picked.name, text: await picked.text() });
    setError(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!note.trim() && !link.trim() && !file?.text.trim()) {
      setError("Describe what you made, or add a link or a file.");
      return;
    }
    setError(null);
    void onDeliver({
      note: note.trim(),
      link: link.trim() || null,
      filename: file?.name ?? null,
      extractedText: file?.text ?? "",
    });
  }

  return (
    <form className="deliver" onSubmit={handleSubmit}>
      <div className="field">
        <div className="field-head">
          <label htmlFor="note">What did you make?</label>
          <button type="button" className="link-btn" onClick={useSample} disabled={busy}>
            Fill in an example
          </button>
        </div>
        <textarea
          id="note"
          rows={6}
          value={note}
          disabled={busy}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Go through the checklist and say how you covered each point."
        />
      </div>
      <div className="field">
        <label htmlFor="link">Link to the files (optional)</label>
        <input
          id="link"
          type="url"
          value={link}
          disabled={busy}
          onChange={(event) => setLink(event.target.value)}
          placeholder="https://"
        />
      </div>
      <div className="field">
        <label htmlFor="file">Text file (optional)</label>
        <input
          id="file"
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          disabled={busy}
          onChange={(event) => void pickFile(event.target.files?.[0])}
        />
      </div>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? "The agent is checking…" : "Deliver"}
      </button>
      <p className="muted">The agent checks it right away. This can take a few seconds.</p>
    </form>
  );
}
