"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { nodeMutation } from "@/lib/api/node";
import { getBirthDate, isAdult, saveBirthDate } from "./AgeGate";

/** Date of birth, the safety pages and a way to report a risk to a child. */
export default function SafetySettings() {
  const { logout } = useAuth();
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [canChange, setCanChange] = useState(true);
  const [changeUntil, setChangeUntil] = useState("");
  const [details, setDetails] = useState("");
  const [sent, setSent] = useState("");

  useEffect(() => {
    getBirthDate()
      .then((age) => {
        setDate(age.dateOfBirth ?? "");
        setCanChange(age.canChange ?? true);
        setChangeUntil(age.changeUntil?.slice(0, 10) ?? "");
      })
      .catch(() => {});
  }, []);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!date || !canChange) return;
    if (!isAdult(date) && !window.confirm("This says you are under 18. Saving it will permanently close your account. Is it correct?")) return;
    setNote("");
    try {
      await saveBirthDate(date);
      setNote("Saved.");
    } catch (failure) {
      if (!isAdult(date)) logout(true);
      else setNote(failure instanceof Error ? failure.message : "Could not save.");
    }
  };

  const report = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await nodeMutation("/api/safety/report", { details: details.trim(), about: "" });
      setDetails("");
      setSent("Thank you. Our team will review this urgently.");
    } catch (failure) {
      setSent(failure instanceof Error ? failure.message : "Could not send your report.");
    }
  };

  return (
    <section aria-labelledby="safety-settings" className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-5">
      <h2 id="safety-settings" className="text-lg font-bold">Safety</h2>
      <form onSubmit={save} className="grid gap-2">
        <label className="grid gap-2 text-sm font-semibold">
          Date of birth <span className="font-normal text-muted">Private, used only to check your age</span>
          <input type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} disabled={!canChange} className="field" />
        </label>
        <p className="text-xs text-muted">
          {canChange
            ? changeUntil ? `You can correct it until ${changeUntil}.` : "You can correct it for 30 days after adding it."
            : "It can no longer be changed. If it's wrong, email contact@lambrk.com."}
        </p>
        {canChange && <button className="primary-button" disabled={!date}>Save</button>}
        {note && <p role="status" className="text-sm text-muted">{note}</p>}
      </form>
      <form onSubmit={report} className="grid gap-2">
        <label className="grid gap-2 text-sm font-semibold">
          Report a child safety concern
          <textarea rows={3} minLength={10} maxLength={2000} required value={details} onChange={(event) => setDetails(event.target.value)} className="field resize-none" placeholder="What happened? Include a username or link if you can." />
        </label>
        <p className="text-xs text-muted">If a child is in immediate danger, call 112, or Childline on 1098 in India.</p>
        <button className="primary-button" disabled={details.trim().length < 10}>Send report</button>
        {sent && <p role="status" className="text-sm text-muted">{sent}</p>}
      </form>
      <div className="flex gap-4 text-sm underline">
        <Link href="/lambrk/child-safety">Child safety standards</Link>
        <Link href="/lambrk/privacy-policy">Privacy policy</Link>
        <Link href="/lambrk/security">Security and encryption</Link>
      </div>
    </section>
  );
}
