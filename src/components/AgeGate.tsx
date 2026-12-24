"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { nodeMutation, nodeRequest } from "@/lib/api/node";

const MINIMUM_AGE = 18;

/** Whether someone born on `date` (YYYY-MM-DD) is old enough. */
export function isAdult(date: string) {
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - MINIMUM_AGE);
  return date <= cutoff.toISOString().slice(0, 10);
}

export const getBirthDate = () =>
  nodeRequest<{ dateOfBirth: string | null; canChange?: boolean; changeUntil?: string | null }>("/api/age");

export const saveBirthDate = (dateOfBirth: string) =>
  nodeMutation("/api/age", { dateOfBirth }, "PUT");

/** Nothing else can be done until an adult's date of birth is on the account. The server enforces it too. */
export default function AgeGate() {
  const { user, isAuthenticated, logout } = useAuth();
  // The account that still owes a date of birth, so the answer for one is never shown to another.
  const [neededFor, setNeededFor] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    if (isAuthenticated && user?.id) {
      getBirthDate()
        .then((age) => current && setNeededFor(age.dateOfBirth ? null : user.id))
        .catch(() => {});
    }
    return () => {
      current = false;
    };
  }, [isAuthenticated, user?.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!date || busy) return;
    setBusy(true);
    setError("");
    try {
      await saveBirthDate(date);
      window.location.reload();
    } catch (failure) {
      if (!isAdult(date)) {
        // The server has closed the account.
        setClosed(true);
        setNeededFor(null);
        logout(true);
      } else {
        setError(failure instanceof Error ? failure.message : "Could not save. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const needed = isAuthenticated && neededFor !== null && neededFor === user?.id;
  if (!needed && !closed) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="age-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-background p-6">
      {closed ? (
        <div className="max-w-sm text-center">
          <h2 id="age-title" className="text-2xl font-bold">Account closed</h2>
          <p className="mt-3 text-muted">You must be at least {MINIMUM_AGE} to use Lambrk.</p>
          <button type="button" className="primary-button mt-6 w-full" onClick={() => setClosed(false)}>OK</button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid w-full max-w-sm gap-4">
          <h2 id="age-title" className="text-2xl font-bold">Your date of birth</h2>
          <p className="text-sm text-muted">We need it to keep Lambrk safe. It is private and never shown on your profile.</p>
          <input type="date" required min="1900-01-01" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} aria-label="Date of birth" className="field" />
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <button disabled={!date || busy} className="primary-button w-full">Continue</button>
        </form>
      )}
    </div>
  );
}
