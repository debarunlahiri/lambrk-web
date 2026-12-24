"use client";

import { useEffect, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Filter } from "lucide-react";
import { Button, Card, inputClass, Spinner } from "./ui";

export type ColumnFilter =
  | { type: "text"; param: string; options?: { param: string; choices: { value: string; label: string }[] } }
  | { type: "choices"; param: string; choices: { value: string; label: string }[] }
  | { type: "number"; param: string; unit?: string }
  | { type: "date"; param: string };

export interface Column<T> {
  key: string;
  label: string;
  filter?: ColumnFilter;
  /** False where the server can't order by this column. */
  sortable?: boolean;
  align?: "right";
  render: (row: T) => ReactNode;
}

/** What is filtered and how it is sorted, as the parameters the server takes. */
export interface TableQuery {
  sort: string;
  dir: "asc" | "desc";
  filters: Record<string, string>;
}

const paramsOf = (filter: ColumnFilter) => {
  if (filter.type === "number") return [`${filter.param}Min`, `${filter.param}Max`];
  if (filter.type === "date") return [`${filter.param}From`, `${filter.param}To`];
  if (filter.type === "text" && filter.options) return [filter.param, filter.options.param];
  return [filter.param];
};

/** A table whose column headers sort and filter, as a spreadsheet's do. Actions stay pinned to the right. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  query,
  onQuery,
  actions,
  onOpen,
  loading,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  query: TableQuery;
  onQuery: (query: TableQuery) => void;
  actions: (row: T) => ReactNode;
  /** Opens a row. Give the row a link too, for the keyboard. */
  onOpen?: (row: T) => void;
  loading: boolean;
  empty: string;
}) {
  const [open, setOpen] = useState<{ column: Column<T>; top: number; left: number } | null>(null);
  const isFiltered = (column: Column<T>) => !!column.filter && paramsOf(column.filter).some((p) => query.filters[p]);

  const toggle = (column: Column<T>, event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    // Placed against the window, so the table's own scrolling can't cut it off.
    setOpen({ column, top: box.bottom + 6, left: Math.max(8, Math.min(box.left, window.innerWidth - 272)) });
  };

  return (
    <Card className="overflow-hidden">
      <div className="max-h-[70dvh] overflow-auto">
        <table className={`w-full border-separate border-spacing-0 text-sm transition-opacity ${loading ? "opacity-60" : ""}`}>
          <thead>
            <tr>
              {columns.map((column) => {
                const sorted = query.sort === column.key;
                const inert = column.sortable === false && !column.filter;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={sorted ? (query.dir === "asc" ? "ascending" : "descending") : undefined}
                    className={`sticky top-0 z-10 whitespace-nowrap border-b border-border bg-surface px-3 py-2 font-semibold ${column.align === "right" ? "text-right" : "text-left"}`}
                  >
                    {inert ? (
                      column.label
                    ) : (
                    <button
                      type="button"
                      aria-label={`Sort and filter ${column.label}`}
                      aria-expanded={open?.column.key === column.key}
                      onClick={(e) => toggle(column, e)}
                      className="inline-flex items-center gap-1.5 rounded-md hover:text-accent"
                    >
                      {column.label}
                      {sorted && (query.dir === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}
                      <Filter size={13} className={isFiltered(column) ? "fill-accent text-accent" : "text-muted"} />
                    </button>
                    )}
                  </th>
                );
              })}
              <th scope="col" className="sticky right-0 top-0 z-20 border-b border-l border-border bg-surface px-3 py-2 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className={`group ${onOpen ? "cursor-pointer" : ""}`}
                onClick={(e) => {
                  // A button or link inside the row does its own job, and selecting text isn't a click.
                  if ((e.target as HTMLElement).closest("a, button, summary, input, dialog")) return;
                  if (!window.getSelection()?.toString()) onOpen?.(row);
                }}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`border-b border-border px-3 py-2.5 align-middle group-hover:bg-surface/60 ${column.align === "right" ? "text-right tabular-nums" : ""}`}
                  >
                    {column.render(row)}
                  </td>
                ))}
                <td className="sticky right-0 whitespace-nowrap border-b border-l border-border bg-card px-3 py-2 text-right">
                  {actions(row)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (loading ? <Spinner /> : <p className="px-4 py-16 text-center text-muted">{empty}</p>)}
      </div>
      {open && (
        <FilterMenu
          key={open.column.key}
          column={open.column}
          position={{ top: open.top, left: open.left }}
          query={query}
          onApply={(next) => {
            onQuery(next);
            setOpen(null);
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </Card>
  );
}

function FilterMenu<T>({
  column,
  position,
  query,
  onApply,
  onClose,
}: {
  column: Column<T>;
  position: { top: number; left: number };
  query: TableQuery;
  onApply: (query: TableQuery) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(query.filters);
  const filter = column.filter;
  const set = (param: string, value: string) => setDraft((old) => ({ ...old, [param]: value }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const apply = (e: FormEvent) => {
    e.preventDefault();
    onApply({ ...query, filters: draft });
  };

  const clear = () => {
    if (!filter) return;
    const gone = paramsOf(filter);
    onApply({ ...query, filters: Object.fromEntries(Object.entries(query.filters).filter(([key]) => !gone.includes(key))) });
  };

  const checkboxes = (param: string, choices: { value: string; label: string }[]) => {
    const picked = (draft[param] ?? "").split(",").filter(Boolean);
    return choices.map((choice) => (
      <label key={choice.value} className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={picked.includes(choice.value)}
          onChange={(e) =>
            set(param, (e.target.checked ? [...picked, choice.value] : picked.filter((v) => v !== choice.value)).join(","))
          }
        />
        {choice.label}
      </label>
    ));
  };

  const bound = (param: string, label: string, type: "number" | "date") => (
    <label className="flex flex-col gap-1">
      {label}
      <input type={type} value={draft[param] ?? ""} onChange={(e) => set(param, e.target.value)} className={inputClass} />
    </label>
  );

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden />
      <div role="dialog" aria-label={`${column.label} filter`} className="fixed z-50 w-64 rounded-xl border border-border bg-card p-3 text-sm shadow-2xl" style={position}>
        {column.sortable !== false && (["asc", "desc"] as const).map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => onApply({ ...query, sort: column.key, dir })}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-surface ${query.sort === column.key && query.dir === dir ? "font-semibold text-accent" : ""}`}
          >
            {dir === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            {filter?.type === "number" ? (dir === "asc" ? "Smallest first" : "Largest first") : filter?.type === "date" ? (dir === "asc" ? "Oldest first" : "Newest first") : dir === "asc" ? "Sort A to Z" : "Sort Z to A"}
          </button>
        ))}
        {filter && (
          <form onSubmit={apply} className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
            {filter.type === "text" && (
              <>
                <input autoFocus aria-label={`${column.label} contains`} placeholder="Contains…" value={draft[filter.param] ?? ""} onChange={(e) => set(filter.param, e.target.value)} className={inputClass} />
                {filter.options && checkboxes(filter.options.param, filter.options.choices)}
              </>
            )}
            {filter.type === "choices" && checkboxes(filter.param, filter.choices)}
            {filter.type === "number" && (
              <>
                {bound(`${filter.param}Min`, filter.unit ? `At least (${filter.unit})` : "At least", "number")}
                {bound(`${filter.param}Max`, filter.unit ? `At most (${filter.unit})` : "At most", "number")}
              </>
            )}
            {filter.type === "date" && (
              <>
                {bound(`${filter.param}From`, "From (UTC)", "date")}
                {bound(`${filter.param}To`, "To (UTC)", "date")}
              </>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <Button onClick={clear}>Clear</Button>
              <Button type="submit" tone="primary">
                Apply
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
