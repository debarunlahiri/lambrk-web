"use client";

import { useAuth } from "@/contexts/AuthContext";
import Modal from "./Modal";

export default function AccountPrompt() {
  const { user, showSavePrompt, saveAccount, declineSaveAccount } = useAuth();
  if (!user || !showSavePrompt) return null;
  return (
    <Modal title="Save your login?" onClose={declineSaveAccount}>
      <p className="mb-5 text-sm text-muted">
        Save @{user.username} on this browser so you can switch back without
        entering your password. Only save your login on a device you trust.
      </p>
      <div className="flex gap-3">
        <button
          onClick={declineSaveAccount}
          className="flex-1 rounded-full border border-border px-4 py-3 text-sm font-semibold"
        >
          Not now
        </button>
        <button
          onClick={saveAccount}
          className="flex-1 rounded-full bg-accent px-4 py-3 text-sm font-bold text-white"
        >
          Save login
        </button>
      </div>
    </Modal>
  );
}
