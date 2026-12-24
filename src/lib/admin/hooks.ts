import { useCallback, useEffect, useState } from "react";
import type { TableQuery } from "@/components/admin/DataTable";

const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");

/** Runs [load] whenever it changes, so pass it through useCallback. The old data stays while the next loads. */
export function useLoad<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{ load?: () => Promise<T>; data?: T; error: string }>({ error: "" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    load()
      .then((data) => current && setResult({ load, data, error: "" }))
      .catch((e) => current && setResult((old) => ({ load, data: old.data, error: messageOf(e) })));
    return () => {
      current = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: result.data, error: result.error, loading: result.load !== load, reload };
}

/** One change at a time, remembering which row it is for and why it failed. */
export function useAction(after: () => void) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const run = async (id: string, work: () => Promise<unknown>) => {
    setBusy(id);
    setError("");
    try {
      await work();
      after();
      return true;
    } catch (e) {
      setError(messageOf(e));
      return false;
    } finally {
      setBusy("");
    }
  };
  return { busy, error, run };
}

export function useDebounced(value: string, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value.trim()), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/** A table's search box, column filters, sort order and page. Any change goes back to the first page. */
export function useTable(initial: TableQuery) {
  const [search, setSearch] = useState("");
  const q = useDebounced(search);
  const [query, setQuery] = useState(initial);
  const [offset, setOffset] = useState(0);
  const change = useCallback((next: TableQuery) => {
    setQuery(next);
    setOffset(0);
  }, []);
  return {
    search,
    q,
    query,
    offset,
    setOffset,
    change,
    onSearch: (value: string) => {
      setSearch(value);
      setOffset(0);
    },
    filtered: !!search || Object.values(query.filters).some(Boolean),
    clear: () => {
      setSearch("");
      change({ ...query, filters: {} });
    },
  };
}
