"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

export default function LoadMore({
  hasMore,
  loading,
  onLoad,
  error,
}: {
  hasMore: boolean;
  loading: boolean;
  onLoad: () => void;
  error?: string;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hasMore || loading || error || !sentinel.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onLoad();
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, loading, error, onLoad]);
  return (
    <div
      ref={sentinel}
      className="flex min-h-16 items-center justify-center gap-3 py-4"
    >
      {loading ? (
        <Loader2
          size={20}
          className="animate-spin text-muted"
          aria-label="Loading more"
        />
      ) : error ? (
        <div className="text-center">
          <p role="alert" className="mb-3 text-sm text-red-500">
            {error}
          </p>
          <button onClick={onLoad} className="secondary-button">
            Try again
          </button>
        </div>
      ) : hasMore ? (
        <button onClick={onLoad} className="text-sm text-accent">
          Load more
        </button>
      ) : null}
    </div>
  );
}
