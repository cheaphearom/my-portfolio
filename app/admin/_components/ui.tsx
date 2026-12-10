import type { ReactNode } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-night px-3 py-2 text-sm normal-case tracking-normal text-bone placeholder:text-smoke/50 transition-colors hover:border-white/20 focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/25";

const labelClass = "block text-xs font-medium uppercase tracking-[0.12em] text-smoke";

function Hint({ children }: { children?: ReactNode }) {
  return children ? (
    <span className="mt-1.5 block text-xs normal-case tracking-normal text-smoke/70">{children}</span>
  ) : null;
}

export function Field({
  label,
  name,
  defaultValue = "",
  type = "text",
  required = false,
  placeholder,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: "text" | "email" | "number" | "url";
  required?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        className={inputClass}
      />
      <Hint>{hint}</Hint>
    </label>
  );
}

export function TextArea({
  label,
  name,
  defaultValue = "",
  rows = 4,
  hint,
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  hint?: string;
  required?: boolean;
}) {
  return (
    <label className={labelClass}>
      {label}
      <textarea
        name={name}
        defaultValue={defaultValue}
        rows={rows}
        required={required}
        className={`${inputClass} leading-6`}
      />
      <Hint>{hint}</Hint>
    </label>
  );
}

export function Select({
  label,
  name,
  defaultValue,
  options,
  labels,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: readonly string[];
  /** Display text per option value; the value itself is shown when missing. */
  labels?: Record<string, string>;
  hint?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      <select name={name} defaultValue={defaultValue} className={inputClass}>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
      <Hint>{hint}</Hint>
    </label>
  );
}

export function Checkbox({
  label,
  name,
  defaultChecked = false,
  hint,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-2.5 text-sm text-bone">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 size-4 shrink-0 rounded accent-blood"
      />
      <span>
        {label}
        {hint ? <span className="mt-1 block text-xs text-smoke/80">{hint}</span> : null}
      </span>
    </label>
  );
}

export function SubmitButton({
  children,
  tone = "primary",
}: {
  children: ReactNode;
  tone?: "primary" | "danger" | "quiet";
}) {
  const tones = {
    primary: "bg-blood text-snow hover:bg-[#ff2a24]",
    danger: "bg-red-600/15 text-red-300 ring-1 ring-inset ring-red-500/40 hover:bg-red-600/25 light:text-red-700",
    quiet: "text-bone ring-1 ring-inset ring-white/15 hover:bg-white/5",
  };
  return (
    <button
      type="submit"
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

/** A plain dark panel. */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/10 bg-coal ${className}`}>{children}</div>
  );
}

export function Banner({
  saved,
  error,
}: {
  saved?: string | string[];
  error?: string | string[];
}) {
  const errorText = Array.isArray(error) ? error[0] : error;
  if (errorText) {
    return (
      <p
        role="alert"
        className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200 light:text-red-700"
      >
        {errorText}
      </p>
    );
  }
  if (saved) {
    return (
      <p
        role="status"
        className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 light:text-emerald-800"
      >
        Saved. The public site updates within a minute.
      </p>
    );
  }
  return null;
}

export function PageTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <header className="mb-8 border-b border-white/10 pb-6">
      <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
      {description ? <p className="mt-2 max-w-[62ch] text-sm leading-6 text-smoke">{description}</p> : null}
    </header>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-smoke">
      {children}
    </p>
  );
}

export function NoDatabase() {
  return (
    <Card className="p-6">
      <h1 className="text-xl font-semibold text-white">Database not connected</h1>
      <p className="mt-3 max-w-[60ch] text-sm leading-6 text-smoke">
        Set <code className="font-mono text-bone">DATABASE_URL</code> in{" "}
        <code className="font-mono text-bone">.env.local</code>, then run{" "}
        <code className="font-mono text-bone">npm run db:push</code> and{" "}
        <code className="font-mono text-bone">npm run db:seed</code>. See the README.
      </p>
    </Card>
  );
}

/** A "+ Add new" panel that opens the create form. Place it above the list. */
export function AddNew({
  label,
  children,
  defaultOpen = false,
}: {
  label: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      className="group mb-8 rounded-xl border border-white/10 bg-coal open:border-blood/40"
      open={defaultOpen}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-md bg-blood text-snow"
        >
          <Plus size={16} strokeWidth={2.5} />
        </span>
        Add new {label}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="ml-auto text-smoke transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-5 border-t border-white/10 p-5">{children}</div>
    </details>
  );
}

/** One editable row: a collapsed summary that expands into the edit form. */
export function EditableItem({
  summary,
  children,
  deleteAction,
  id,
}: {
  summary: ReactNode;
  children: ReactNode;
  deleteAction: (formData: FormData) => void | Promise<void>;
  id: number;
}) {
  return (
    <details className="group rounded-xl border border-white/10 bg-coal transition-colors open:border-white/20">
      <summary className="flex cursor-pointer select-none list-none items-center gap-3 rounded-xl px-4 py-3 text-sm text-bone transition-colors hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">{summary}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="shrink-0 text-smoke transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-5 border-t border-white/10 p-5">
        {children}

        <details className="border-t border-white/10 pt-4 text-sm">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-red-300 hover:text-red-200 light:text-red-700 [&::-webkit-details-marker]:hidden">
            <Trash2 size={14} aria-hidden="true" />
            Delete…
          </summary>
          <form action={deleteAction} className="mt-3 flex flex-wrap items-center gap-3">
            <input type="hidden" name="id" value={id} />
            <span className="text-smoke">This cannot be undone.</span>
            <SubmitButton tone="danger">Yes, delete</SubmitButton>
          </form>
        </details>
      </div>
    </details>
  );
}

/** The collapsed view of one list row: icon, title, a muted line and badges. */
export function ItemSummary({
  icon,
  title,
  subtitle,
  meta,
  badges,
}: {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  badges?: ReactNode;
}) {
  return (
    <span className="flex min-w-0 items-center gap-3.5">
      {icon ? (
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-night text-blood"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-white">{title}</span>
          {badges}
        </span>
        {typeof subtitle === "string" ? (
          subtitle ? <span className="mt-0.5 block truncate text-xs text-smoke">{subtitle}</span> : null
        ) : (
          subtitle
        )}
      </span>
      {meta ? (
        <span className="hidden shrink-0 font-mono text-xs text-smoke sm:block">{meta}</span>
      ) : null}
    </span>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "accent";
}) {
  const tones = {
    neutral: "bg-white/10 text-smoke",
    success: "bg-emerald-500/15 text-emerald-300 light:text-emerald-700",
    accent: "bg-blood text-snow",
  };
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wider ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** "4 projects" above a list. */
export function ListHeader({ count, singular, plural }: { count: number; singular: string; plural: string }) {
  return (
    <p className="mb-3 text-xs font-medium uppercase tracking-[0.12em] text-smoke">
      {count} {count === 1 ? singular : plural}
    </p>
  );
}

/** A titled group of fields inside a form. */
export function FormSection({
  title,
  children,
  columns = 2,
}: {
  title: string;
  children: ReactNode;
  columns?: 1 | 2 | 3;
}) {
  const grid = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" }[columns];
  return (
    <fieldset className="space-y-4">
      <legend className="mb-4 flex w-full items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-blood">
        {title}
        <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
      </legend>
      <div className={`grid gap-4 ${grid}`}>{children}</div>
    </fieldset>
  );
}

/** The bottom bar of a form, with the save button on the right. */
export function FormActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
      {children}
    </div>
  );
}
