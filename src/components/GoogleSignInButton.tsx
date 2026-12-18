"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface GoogleIdentity {
  initialize: (options: {
    client_id: string;
    callback: (result: { credential: string }) => void;
    auto_select: boolean;
  }) => void;
  renderButton: (
    element: HTMLElement,
    options: {
      type: string;
      theme: string;
      size: string;
      text: string;
      shape: string;
      width: number;
    },
  ) => void;
  disableAutoSelect: () => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

let initialized = false;
let credentialHandler: ((credential: string) => void) | null = null;

export default function GoogleSignInButton({
  onError,
  disabled = false,
  returnTo = "/",
}: {
  onError: (message: string) => void;
  disabled?: boolean;
  returnTo?: string;
}) {
  const { googleLogin } = useAuth();
  const router = useRouter();
  const target = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  useEffect(() => {
    const identity = window.google?.accounts.id;
    if (!ready || !identity || !target.current || !clientId || !apiKey) return;

    const handler = (credential: string) => {
      setBusy(true);
      onError("");
      googleLogin(credential)
        .then(() => router.replace(returnTo))
        .catch((error: unknown) =>
          onError(
            error instanceof Error ? error.message : "Google sign-in failed.",
          ),
        )
        .finally(() => setBusy(false));
    };
    credentialHandler = handler;
    if (!initialized) {
      identity.initialize({
        client_id: clientId,
        auto_select: false,
        callback: (result) => credentialHandler?.(result.credential),
      });
      initialized = true;
    }
    identity.renderButton(target.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "pill",
      width: Math.min(target.current.clientWidth || 360, 400),
    });
    return () => {
      if (credentialHandler === handler) credentialHandler = null;
    };
  }, [ready, clientId, apiKey, googleLogin, onError, router, returnTo]);

  if (!clientId || !apiKey) return null;

  return (
    <div
      className="relative flex min-h-11 w-full justify-center"
      aria-busy={busy}
    >
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
        onError={() => {
          setFailed(true);
          onError(
            "Google sign-in could not load. Please try again or use your username.",
          );
        }}
      />
      <div
        ref={target}
        className={`w-full ${busy || disabled ? "pointer-events-none opacity-50" : ""}`}
        inert={busy || disabled}
      />
      {((!ready && !failed) || busy) && (
        <Loader2
          size={20}
          className="absolute top-3 animate-spin text-muted"
          aria-label="Loading Google sign-in"
        />
      )}
    </div>
  );
}
