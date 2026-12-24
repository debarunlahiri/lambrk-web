"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AuthProvider from "@/contexts/AuthContext";
import { useAuth } from "@/contexts/AuthContext";
import WebSocketProvider from "@/contexts/WebSocketContext";
import { ToastProvider } from "@/contexts/ToastContext";
import TopNav from "@/components/TopNav";
import BottomNav from "@/components/BottomNav";
import AccountPrompt from "@/components/AccountPrompt";
import Sidebar from "@/components/Sidebar";
import AgeGate from "@/components/AgeGate";

const protectedRoutes = [
  "/bookmarks",
  "/compose",
  "/create-community",
  "/files",
  "/messages",
  "/notifications",
  "/profile",
  "/settings",
  "/setup",
  "/drafts",
  "/stories",
];

// Public pages rendered without the app shell (no sidebar, nav or auth providers).
const standalonePages = [
  "/compass/privacy-policy",
  "/lambrk/privacy-policy",
  "/lambrk/child-safety",
  "/lambrk/terms",
  "/lambrk/community-guidelines",
  "/lambrk/security",
  "/splitease/privacy-policy",
  "/stride/privacy-policy",
];

function AuthRouteHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, pendingSetup } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && pendingSetup && pathname !== "/setup") {
      router.replace("/setup");
      return;
    }
    if (isAuthenticated) return;

    router.refresh();
    if (
      protectedRoutes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`),
      )
    ) {
      router.replace(
        `/login?next=${encodeURIComponent(pathname + window.location.search)}`,
      );
    }
  }, [isAuthenticated, isLoading, pendingSetup, pathname, router]);

  useEffect(() => {
    function handleLogout() {
      router.refresh();
    }

    window.addEventListener("lambrk:logout", handleLogout);
    return () => window.removeEventListener("lambrk:logout", handleLogout);
  }, [router]);

  return null;
}

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const isAuthPage = ["/login", "/register", "/recover", "/setup"].includes(
    pathname,
  );
  const isLoopMix = pathname === "/loopmix";
  const isMessages =
    pathname === "/messages" || pathname.startsWith("/messages/");

  // Signed-out visitors get the full-width landing page at "/", without the app shell.
  if (pathname === "/" && !isAuthenticated) {
    return children;
  }

  return (
    <>
      {/* Sidebar on desktop */}
      <Sidebar />

      {/* Top nav — hidden on mobile loopmix via CSS */}
      <TopNav />

      {/* Main content — shifts right on desktop for sidebar */}
      <main className={`flex-1 ${isAuthPage ? "" : "md:ml-[72px] lg:ml-64"}`}>
        {isMessages ? (
          <div className="px-4 pb-4 pt-4 md:pt-6">{children}</div>
        ) : (
          <div
            className={`mx-auto w-full max-w-3xl ${isLoopMix ? "" : "px-4 pb-24 pt-4 md:pt-6"}`}
          >
            {children}
          </div>
        )}
      </main>

      <BottomNav />
    </>
  );
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (
    standalonePages.includes(pathname) ||
    pathname === "/docs" ||
    pathname.startsWith("/docs/") ||
    // The admin has its own sign-in and frame.
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return children;
  }

  return (
    <AuthProvider>
      <SessionShell>{children}</SessionShell>
    </AuthProvider>
  );
}

function SessionShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return (
    <WebSocketProvider key={user?.id || "guest"}>
      <ToastProvider>
        <AuthRouteHandler />
        <AppShell>{children}</AppShell>
        <AccountPrompt />
        <AgeGate />
      </ToastProvider>
    </WebSocketProvider>
  );
}
