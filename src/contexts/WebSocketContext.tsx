"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { getUnreadMessageCount, getUnreadNotificationCount } from "@/lib/api";

interface ActivityContextValue {
  unreadCount: number;
  unreadMessageCount: number;
  refreshUnreadCount: () => Promise<void>;
  refreshUnreadMessages: () => Promise<void>;
}
const ActivityContext = createContext<ActivityContextValue | null>(null);
export function useActivity() {
  const context = useContext(ActivityContext);
  if (!context)
    throw new Error("useActivity must be used within the activity provider");
  return context;
}
export const useWebSocket = useActivity;

/** The Node API uses REST polling, matching the Android app. No STOMP connection is opened. */
export default function ActivityProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const userId = user?.id;
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const refreshUnreadCount = useCallback(async () => {
    if (!userId) return;
    setUnreadCount(await getUnreadNotificationCount());
  }, [userId]);
  const refreshUnreadMessages = useCallback(async () => {
    if (!userId) return;
    setUnreadMessageCount(await getUnreadMessageCount());
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let busy = false;
    const poll = async () => {
      if (document.hidden || busy) return;
      busy = true;
      const [notifications, messages] = await Promise.allSettled([
        getUnreadNotificationCount(),
        getUnreadMessageCount(),
      ]);
      if (!cancelled) {
        if (notifications.status === "fulfilled")
          setUnreadCount(notifications.value);
        if (messages.status === "fulfilled")
          setUnreadMessageCount(messages.value);
      }
      busy = false;
    };
    void poll();
    const timer = setInterval(() => {
      void poll();
    }, 15000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [userId]);
  const value = useMemo(
    () => ({
      unreadCount,
      unreadMessageCount,
      refreshUnreadCount,
      refreshUnreadMessages,
    }),
    [
      unreadCount,
      unreadMessageCount,
      refreshUnreadCount,
      refreshUnreadMessages,
    ],
  );
  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
}
