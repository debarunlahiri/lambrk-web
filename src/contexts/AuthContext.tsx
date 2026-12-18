"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ApiError,
  login as apiLogin,
  register as apiRegister,
  refreshToken as apiRefresh,
  signInWithGoogleCredential,
  recoverAccount as apiRecover,
  revokeSession,
  changePassword,
  setUnauthorizedHandler,
  clearUnauthorizedHandler,
  type AuthResponse,
  type RegisterRequest,
} from "@/lib/api";
import {
  declineSave,
  getSavedAccounts,
  hasDeclinedSave,
  updateSavedSession,
  writeSavedAccounts,
  type SavedAccount,
} from "@/lib/accounts";
import { resetPagination } from "@/lib/api/node";

export interface AccountSetup {
  username: string;
  recoveryToken: string | null;
  recoveryTokenQR: string | null;
  generatedPassword: string | null;
}

interface AuthContextValue {
  user: AuthResponse["user"] | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  pendingSetup: AccountSetup | null;
  savedAccounts: SavedAccount[];
  showSavePrompt: boolean;
  login: (username: string, password: string) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<AuthResponse>;
  recover: (
    username: string,
    recoveryToken: string,
    password: string,
  ) => Promise<void>;
  finishSetup: (password?: string) => Promise<void>;
  logout: (forget?: boolean) => void;
  refreshSession: () => Promise<boolean>;
  updateUser: (user: AuthResponse["user"]) => void;
  saveAccount: () => void;
  declineSaveAccount: () => void;
  switchAccount: (id: string) => Promise<void>;
  removeAccount: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
let version = 0;
let refreshInFlight: {
  version: number;
  promise: Promise<AuthResponse | null>;
} | null = null;

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}

function readSession(): AuthResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const user = JSON.parse(localStorage.getItem("lambrk_user") || "null");
    const accessToken = localStorage.getItem("lambrk_access_token");
    const refreshToken = localStorage.getItem("lambrk_refresh_token");
    if (!user?.id || !accessToken || !refreshToken) return null;
    const expiresAt =
      Number(localStorage.getItem("lambrk_token_expires_at")) || Date.now();
    return {
      user,
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: Math.max(0, (expiresAt - Date.now()) / 1000),
    };
  } catch {
    return null;
  }
}

function storeSession(session: AuthResponse) {
  localStorage.setItem("lambrk_access_token", session.accessToken);
  localStorage.setItem("lambrk_refresh_token", session.refreshToken);
  localStorage.setItem("lambrk_user", JSON.stringify(session.user));
  localStorage.setItem(
    "lambrk_token_expires_at",
    String(Date.now() + session.expiresIn * 1000),
  );
  updateSavedSession(session);
}

function clearSession() {
  for (const key of [
    "lambrk_access_token",
    "lambrk_refresh_token",
    "lambrk_user",
    "lambrk_token_expires_at",
  ]) {
    localStorage.removeItem(key);
  }
  resetPagination();
  window.dispatchEvent(new Event("lambrk:logout"));
}

async function performRefresh(): Promise<AuthResponse | null> {
  if (refreshInFlight?.version === version) return refreshInFlight.promise;
  const session = readSession();
  if (!session) return null;
  const startedAt = version;
  const promise = apiRefresh(session.refreshToken)
    .then((next) => {
      if (version !== startedAt) {
        if (getSavedAccounts().some((row) => row.user.id === next.user.id))
          updateSavedSession(next);
        else
          void revokeSession(next.accessToken, next.refreshToken).catch(
            () => {},
          );
        return null;
      }
      storeSession(next);
      return next;
    })
    .catch((error: unknown) => {
      if (
        version === startedAt &&
        error instanceof ApiError &&
        [401, 403].includes(error.status)
      ) {
        clearSession();
        const accounts = getSavedAccounts().map((row) =>
          row.user.id === session.user.id
            ? { ...row, refreshToken: null }
            : row,
        );
        writeSavedAccounts(accounts);
      }
      throw error;
    })
    .finally(() => {
      if (refreshInFlight?.promise === promise) refreshInFlight = null;
    });
  refreshInFlight = { version: startedAt, promise };
  return promise;
}

export async function refreshSession() {
  return performRefresh();
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingSetup, setPendingSetup] = useState<AccountSetup | null>(null);
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const switching = useRef(false);
  const authenticating = useRef(false);
  const runAuth = useCallback(
    async (operation: () => Promise<AuthResponse>) => {
      if (authenticating.current)
        throw new Error("Please wait for the current sign-in to finish.");
      authenticating.current = true;
      const startedAt = version;
      try {
        const next = await operation();
        if (version !== startedAt) {
          void revokeSession(next.accessToken, next.refreshToken).catch(
            () => {},
          );
          throw new Error("Your session changed. Please sign in again.");
        }
        return next;
      } finally {
        authenticating.current = false;
      }
    },
    [],
  );

  const adopt = useCallback((next: AuthResponse) => {
    const previous = readSession();
    version += 1;
    resetPagination();
    if (
      previous &&
      previous.user.id !== next.user.id &&
      !getSavedAccounts().some((row) => row.user.id === previous.user.id)
    ) {
      void revokeSession(previous.accessToken, previous.refreshToken).catch(
        () => {},
      );
    }
    const activeSession: AuthResponse = {
      accessToken: next.accessToken,
      refreshToken: next.refreshToken,
      tokenType: next.tokenType,
      expiresIn: next.expiresIn,
      user: next.user,
    };
    storeSession(activeSession);
    setSession(activeSession);
    setPendingSetup(null);
    setIsLoading(false);
    setShowSavePrompt(
      !getSavedAccounts().some((row) => row.user.id === next.user.id) &&
        !hasDeclinedSave(next.user.id),
    );
    window.dispatchEvent(new Event("lambrk:account-changed"));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const syncAccounts = () => setSavedAccounts(getSavedAccounts());
    const syncStorage = (event: StorageEvent) => {
      if (event.key === "lambrk_saved_accounts") {
        syncAccounts();
        return;
      }
      if (
        event.key &&
        ![
          "lambrk_access_token",
          "lambrk_refresh_token",
          "lambrk_user",
          "lambrk_token_expires_at",
        ].includes(event.key)
      )
        return;
      version += 1;
      resetPagination();
      setSession(readSession());
      setPendingSetup(null);
      syncAccounts();
    };
    queueMicrotask(() => {
      if (cancelled) return;
      syncAccounts();
      const stored = readSession();
      setSession(stored);
      setIsLoading(false);
      if (stored) {
        performRefresh()
          .then((next) => {
            if (!cancelled && next) setSession(next);
          })
          .catch(() => {
            if (!cancelled) setSession(readSession());
          });
      }
    });
    window.addEventListener("lambrk:accounts", syncAccounts);
    window.addEventListener("storage", syncStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("lambrk:accounts", syncAccounts);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      const next = await performRefresh();
      if (next) setSession(next);
      return !!next;
    } catch {
      setSession(readSession());
      return false;
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(refresh);
    return clearUnauthorizedHandler;
  }, [refresh]);

  useEffect(() => {
    if (!session) return;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const schedule = (seconds: number) => {
      timer = setTimeout(
        async () => {
          const ok = await refresh();
          if (!cancelled && !ok && readSession()) schedule(30);
        },
        Math.min(2_000_000_000, Math.max(5000, seconds * 800)),
      );
    };
    schedule(session.expiresIn);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [session, refresh]);

  const login = useCallback(
    async (username: string, password: string) =>
      adopt(
        await runAuth(() => apiLogin({ username: username.trim(), password })),
      ),
    [adopt, runAuth],
  );
  const googleLogin = useCallback(
    async (credential: string) =>
      adopt(await runAuth(() => signInWithGoogleCredential(credential))),
    [adopt, runAuth],
  );
  const register = useCallback(
    async (data: RegisterRequest) => {
      const next = await runAuth(() => apiRegister(data));
      adopt(next);
      setPendingSetup({
        username: next.user.username,
        recoveryToken: next.recoveryToken || null,
        recoveryTokenQR: next.recoveryTokenQR?.startsWith(
          "data:image/png;base64,",
        )
          ? next.recoveryTokenQR
          : null,
        generatedPassword: next.generatedPassword || null,
      });
      return next;
    },
    [adopt, runAuth],
  );
  const recover = useCallback(
    async (username: string, token: string, password: string) => {
      const next = await runAuth(() =>
        apiRecover(username.trim(), token.trim(), password),
      );
      adopt(next);
      setPendingSetup({
        username: next.user.username,
        recoveryToken: next.recoveryToken || null,
        recoveryTokenQR: next.recoveryTokenQR?.startsWith(
          "data:image/png;base64,",
        )
          ? next.recoveryTokenQR
          : null,
        generatedPassword: null,
      });
    },
    [adopt, runAuth],
  );
  const finishSetup = useCallback(
    async (password?: string) => {
      if (password && pendingSetup?.generatedPassword)
        await changePassword(pendingSetup.generatedPassword, password);
      setPendingSetup(null);
    },
    [pendingSetup],
  );
  const logout = useCallback((forget = false) => {
    const current = readSession();
    version += 1;
    const saved =
      current &&
      getSavedAccounts().some((row) => row.user.id === current.user.id);
    if (current && (forget || !saved)) {
      void revokeSession(current.accessToken, current.refreshToken).catch(
        () => {},
      );
      if (forget)
        writeSavedAccounts(
          getSavedAccounts().filter((row) => row.user.id !== current.user.id),
        );
    }
    clearSession();
    setSession(null);
    setPendingSetup(null);
    setShowSavePrompt(false);
    window.google?.accounts?.id?.disableAutoSelect();
  }, []);
  const saveAccount = useCallback(() => {
    const current = readSession();
    if (!current) return;
    const rows = getSavedAccounts().filter(
      (row) => row.user.id !== current.user.id,
    );
    writeSavedAccounts([
      ...rows,
      {
        user: current.user,
        accessToken: current.accessToken,
        refreshToken: current.refreshToken,
      },
    ]);
    setShowSavePrompt(false);
  }, []);
  const declineSaveAccount = useCallback(() => {
    if (session) declineSave(session.user.id);
    setShowSavePrompt(false);
  }, [session]);
  const switchAccount = useCallback(
    async (id: string) => {
      if (switching.current || readSession()?.user.id === id) return;
      const saved = getSavedAccounts().find((row) => row.user.id === id);
      if (!saved?.refreshToken)
        throw new Error("That saved login has expired. Sign in again.");
      switching.current = true;
      try {
        const next = await runAuth(() => apiRefresh(saved.refreshToken!));
        updateSavedSession(next);
        adopt(next);
      } catch (error) {
        if (error instanceof ApiError && [401, 403].includes(error.status)) {
          writeSavedAccounts(
            getSavedAccounts().map((row) =>
              row.user.id === id ? { ...row, refreshToken: null } : row,
            ),
          );
        }
        throw error;
      } finally {
        switching.current = false;
      }
    },
    [adopt, runAuth],
  );
  const removeAccount = useCallback(async (id: string) => {
    const saved = getSavedAccounts().find((row) => row.user.id === id);
    writeSavedAccounts(getSavedAccounts().filter((row) => row.user.id !== id));
    declineSave(id);
    if (saved?.refreshToken && readSession()?.user.id !== id) {
      await revokeSession(saved.accessToken, saved.refreshToken).catch(
        () => {},
      );
    }
  }, []);
  const updateUser = useCallback((user: AuthResponse["user"]) => {
    const current = readSession();
    if (!current || current.user.id !== user.id) return;
    const next = { ...current, user };
    storeSession(next);
    setSession(next);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user || null,
      isLoading,
      isAuthenticated: !!session,
      pendingSetup,
      savedAccounts,
      showSavePrompt: showSavePrompt && !pendingSetup,
      login,
      googleLogin,
      register,
      recover,
      finishSetup,
      logout,
      refreshSession: refresh,
      updateUser,
      saveAccount,
      declineSaveAccount,
      switchAccount,
      removeAccount,
    }),
    [
      session,
      isLoading,
      pendingSetup,
      savedAccounts,
      showSavePrompt,
      login,
      googleLogin,
      register,
      recover,
      finishSetup,
      logout,
      refresh,
      updateUser,
      saveAccount,
      declineSaveAccount,
      switchAccount,
      removeAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
