"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Users } from "lucide-react";
import { createCommunity } from "@/lib/api";
import BackButton from "@/components/BackButton";

export default function CreateCommunityPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const group = await createCommunity({
        name: name.trim(),
        title: title.trim(),
        description: description.trim(),
        isPublic: true,
      });
      router.push(`/community/${encodeURIComponent(group.name)}`);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not create this community.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={submit}
      className="mx-auto flex max-w-lg flex-col gap-5 py-6"
    >
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-2xl font-black">Create a community</h1>
      </header>
      <Users size={32} className="text-accent" />
      <p className="text-sm text-muted">
        A public space to share photos, GIFs and videos around a common
        interest.
      </p>
      <label className="grid gap-2 text-sm">
        Community name
        <input
          required
          minLength={3}
          maxLength={30}
          pattern="[A-Za-z0-9_]+"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="field"
        />
        <span className="text-xs text-muted">
          Letters, numbers and underscores. Used in r/{name || "your_community"}
          .
        </span>
      </label>
      <label className="grid gap-2 text-sm">
        Display name
        <input
          required
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="field"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Description
        <textarea
          maxLength={500}
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="field"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <button disabled={busy} className="primary-button">
        {busy && <Loader2 size={18} className="animate-spin" />}Create community
      </button>
    </form>
  );
}
