"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { nodeMutation, nodeRequest } from "@/lib/api/node";

interface About {
  gender: string | null;
  region: string | null;
}

const choices = [
  { value: "WOMAN", label: "Woman" },
  { value: "MAN", label: "Man" },
  { value: "NONBINARY", label: "Non-binary" },
  { value: null, label: "Prefer not to say" },
];

/** Optional, never shown on a profile: creators only see it added up in audience totals. Saves as it is chosen. */
export default function GenderSetting() {
  const [about, setAbout] = useState<About | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    let current = true;
    nodeRequest<About>("/api/analytics/about")
      .then((found) => current && setAbout(found))
      .catch(() => current && setNote("Could not load this setting."));
    return () => {
      current = false;
    };
  }, []);

  const choose = async (gender: string | null) => {
    if (!about || busy) return;
    setBusy(true);
    setNote("");
    try {
      // The region is sent back as it was, so choosing here doesn't clear it.
      setAbout(await nodeMutation<About>("/api/analytics/about", { gender, region: about.region }, "PUT"));
      setNote("Saved");
    } catch (failure) {
      setNote(failure instanceof Error ? failure.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3 rounded-3xl border border-border bg-card p-5">
      <h2 className="font-bold">Gender</h2>
      <p className="text-sm text-muted">
        Optional and never shown on your profile. Creators only see totals, once enough people have watched.
      </p>
      {about ? (
        <fieldset disabled={busy} className="flex flex-wrap gap-2">
          <legend className="sr-only">Gender</legend>
          {choices.map((choice) => (
            <button
              key={choice.label}
              type="button"
              aria-pressed={about.gender === choice.value}
              onClick={() => choose(choice.value)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${about.gender === choice.value ? "border-accent bg-accent/15 text-accent" : "border-border"}`}
            >
              {choice.label}
            </button>
          ))}
        </fieldset>
      ) : (
        !note && <Loader2 aria-label="Loading" className="animate-spin text-muted" />
      )}
      <p role="status" className="text-sm text-muted">
        {note}
      </p>
    </section>
  );
}
