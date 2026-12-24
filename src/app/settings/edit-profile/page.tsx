"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Save } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  findPlaces,
  getCurrentUser,
  updateUserProfile,
  uploadProfileImage,
  type UserProfile,
} from "@/lib/api";
import GenderSetting from "@/components/GenderSetting";
import BackButton from "@/components/BackButton";

export default function EditProfilePage() {
  const { updateUser } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [places, setPlaces] = useState<{ id: string; description: string }[]>(
    [],
  );
  const [searchLocation, setSearchLocation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const avatarInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((row) => {
        if (!cancelled) {
          setProfile(row);
          setName(row.displayName);
          setBio(row.bio || "");
          setLocation(row.location || "");
          setWebsite(row.website || "");
        }
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(
            failure instanceof Error
              ? failure.message
              : "Could not load your profile.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!searchLocation || location.trim().length < 2) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      findPlaces(location)
        .then((rows) => {
          if (!cancelled) setPlaces(rows);
        })
        .catch(() => {
          if (!cancelled) setPlaces([]);
        });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [location, searchLocation]);
  const persistProfile = (row: UserProfile) => {
    setProfile(row);
    updateUser({ ...row, updatedAt: row.updatedAt || row.createdAt });
  };
  const image = async (file: File | undefined, kind: "avatar" | "cover") => {
    if (!file || busy) return;
    if (file.size > 15 * 1024 * 1024) {
      setError("Choose an image under 15 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      persistProfile(await uploadProfileImage(file, kind));
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not upload this image.",
      );
    } finally {
      setBusy(false);
    }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      persistProfile(
        await updateUserProfile({ displayName: name, bio, location, website }),
      );
      router.replace("/profile");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not save your profile.",
      );
    } finally {
      setBusy(false);
    }
  };
  if (!profile)
    return error ? (
      <p role="alert" className="py-12 text-red-500">
        {error}
      </p>
    ) : (
      <Loader2 className="mx-auto my-12 animate-spin" />
    );
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5 py-6">
      <form
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <header className="flex items-center gap-3">
          <BackButton />
          <h1 className="text-2xl font-black">Edit profile</h1>
        </header>
        <div className="relative h-36 overflow-hidden rounded-3xl bg-surface">
          {profile.headerImageUrl && (
            <img
              src={profile.headerImageUrl}
              alt="Profile cover"
              className="h-full w-full object-cover"
            />
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => coverInput.current?.click()}
            className="absolute bottom-3 right-3 rounded-full bg-black/60 p-3 text-white"
            aria-label="Change cover"
          >
            <Camera size={20} />
          </button>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => avatarInput.current?.click()}
          className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-surface"
          aria-label="Change avatar"
        >
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <Camera size={24} />
          )}
          <span className="absolute bottom-0 inset-x-0 flex justify-center bg-black/50 p-1 text-white">
            <Camera size={15} />
          </span>
        </button>
        <input
          ref={avatarInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            void image(event.target.files?.[0], "avatar");
            event.target.value = "";
          }}
        />
        <input
          ref={coverInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            void image(event.target.files?.[0], "cover");
            event.target.value = "";
          }}
        />
        <fieldset disabled={busy} className="flex min-w-0 flex-col gap-5">
          <label className="grid gap-2 text-sm">
            Display name
            <input
              required
              maxLength={50}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="field"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Bio
            <textarea
              maxLength={160}
              rows={3}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              className="field"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Location
            <input
              maxLength={100}
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setSearchLocation(true);
              }}
              className="field"
            />
          </label>
          {searchLocation && places.length > 0 && (
            <ul
              aria-label="Location suggestions"
              className="-mt-3 overflow-hidden rounded-2xl border border-border bg-card"
            >
              {places.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setLocation(place.description);
                      setSearchLocation(false);
                      setPlaces([]);
                    }}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-surface"
                  >
                    {place.description}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="grid gap-2 text-sm">
            Website
            <input
              maxLength={100}
              inputMode="url"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              className="field"
            />
          </label>
        </fieldset>
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
        <button disabled={busy} className="primary-button">
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          Save profile
        </button>
      </form>
      <GenderSetting />
    </div>
  );
}
