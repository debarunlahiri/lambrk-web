"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { inputClass } from "@/components/admin/ui";

export default function PasswordField({
  label,
  note,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; note?: string }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <span className="relative block">
        <input {...props} id={id} type={shown ? "text" : "password"} className={`${inputClass} pr-11`} />
        <button
          type="button"
          aria-label={shown ? `Hide ${label}` : `Show ${label}`}
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-foreground"
        >
          {shown ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </span>
      {note && <span className="text-xs text-muted">{note}</span>}
    </div>
  );
}
