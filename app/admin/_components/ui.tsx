import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Trash2 } from "lucide-react";

const inputClass =
  "mt-2 w-full rounded-lg border border-white/10 bg-night px-3.5 py-2.5 text-sm text-bone shadow-sm placeholder:text-smoke/45 transition-colors hover:border-white/20 focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/25";

const labelClass = "block text-sm font-medium text-bone";

function LabelText({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="flex items-center gap-1">
      {label}
      {required ? (
        <span className="text-blood" aria-hidden="true">
          *
        </span>
      ) : null}
    </span>
  );
}

function Hint({ children }: { children?: ReactNode }) {
  return children ? (
    <span className="mt-1.5 block text-xs font-normal leading-5 text-smoke">{children}</span>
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
  suggestions,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: "text" | "email" | "number" | "url" | "date";
  required?: boolean;
  placeholder?: string;
  hint?: string;
  /** Values offered while typing; any other value is still allowed. */
  suggestions?: string[];
}) {
  const listId = suggestions?.length ? `${name}-suggestions` : undefined;
  return (
    <label className={labelClass}>
      <LabelText label={label} required={required} />
      {listId ? (
        <datalist id={listId}>
          {suggestions!.map((value) => (
            <option key={value} value={value} />
          ))}
        </datalist>
      ) : null}
      <input
        name={name}
        type={type}
        list={listId}
        autoComplete={listId ? "off" : undefined}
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
      <LabelText label={label} required={required} />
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
      <LabelText label={label} />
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

/** An on/off switch. Submits "on" when switched on, like a checkbox. */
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
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="text-sm font-medium text-bone">
        {label}
        {hint ? <span className="mt-1 block text-xs font-normal leading-5 text-smoke">{hint}</span> : null}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
        <span
          aria-hidden="true"
          className="h-6 w-11 rounded-full bg-white/15 transition-colors peer-checked:bg-blood peer-focus-visible:ring-2 peer-focus-visible:ring-blood/40 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-coal"
        />
        <span
          aria-hidden="true"
          className="absolute left-0.5 top-0.5 size-5 rounded-full bg-snow shadow transition-transform peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}

const buttonTones = {
  primary: "bg-blood text-snow shadow-sm hover:brightness-110",
  danger: "bg-red-600/15 text-red-300 ring-1 ring-inset ring-red-500/40 hover:bg-red-600/25 light:text-red-700",
  quiet: "text-bone ring-1 ring-inset ring-white/15 hover:bg-white/5",
};
const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors";

export function SubmitButton({
  children,
  tone = "primary",
  full = false,
}: {
  children: ReactNode;
  tone?: keyof typeof buttonTones;
  full?: boolean;
}) {
  return (
    <button type="submit" className={`${buttonBase} ${buttonTones[tone]} ${full ? "w-full" : ""}`}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  children,
  tone = "primary",
}: {
  href: string;
  children: ReactNode;
  tone?: keyof typeof buttonTones;
}) {
  return (
    <Link href={href} className={`${buttonBase} ${buttonTones[tone]}`}>
      {children}
    </Link>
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
  savedText = "Saved. The public site updates within a minute.",
}: {
  saved?: string | string[];
  error?: string | string[];
  savedText?: string;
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
        {savedText}
      </p>
    );
  }
  return null;
}

export function PageTitle({
  title,
  description,
  back,
  action,
}: {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  action?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {back ? (
        <Link
          href={back.href}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-smoke transition-colors hover:text-bone"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
          {description ? <p className="mt-2 max-w-[62ch] text-sm leading-6 text-smoke">{description}</p> : null}
        </div>
        {action}
      </div>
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

/** A clickable list row that opens the edit page. */
export function ListRow({
  href,
  icon,
  title,
  subtitle,
  meta,
  badges,
}: {
  href: string;
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  badges?: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-white/[0.03] sm:px-5"
      >
        {icon ? (
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-night text-blood"
          >
            {icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate font-medium text-white">{title}</span>
            {badges}
          </span>
          {typeof subtitle === "string" ? (
            subtitle ? <span className="mt-1 block truncate text-sm text-smoke">{subtitle}</span> : null
          ) : (
            subtitle
          )}
        </span>
        {meta ? <span className="hidden shrink-0 text-xs text-smoke sm:block">{meta}</span> : null}
        <span className="hidden shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-smoke ring-1 ring-inset ring-white/10 transition-colors group-hover:text-bone group-hover:ring-white/25 sm:inline-flex">
          Edit
        </span>
        <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-smoke sm:hidden" />
      </Link>
    </li>
  );
}

/** The card that holds list rows, with a count in its header. */
export function ListCard({
  count,
  singular,
  plural,
  children,
}: {
  count: number;
  singular: string;
  plural: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-coal">
      <p className="border-b border-white/10 px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-smoke sm:px-5">
        {count} {count === 1 ? singular : plural}
      </p>
      <ul className="divide-y divide-white/10">{children}</ul>
    </section>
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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider ${tones[tone]}`}
    >
      {tone === "success" ? <span className="size-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

/** Small tags, for skills and tech lists. */
export function Chips({ items, max }: { items: string; max?: number }) {
  const list = items
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (list.length === 0) return null;
  const shown = max ? list.slice(0, max) : list;
  return (
    <span className="mt-2 flex flex-wrap gap-1.5">
      {shown.map((item) => (
        <span
          key={item}
          className="rounded-md border border-white/10 bg-night px-2 py-0.5 text-[0.7rem] text-bone/85"
        >
          {item}
        </span>
      ))}
      {list.length > shown.length ? (
        <span className="px-1 py-0.5 text-[0.7rem] text-smoke">+{list.length - shown.length}</span>
      ) : null}
    </span>
  );
}

/** Edit page: one form, with the sections on the left and a sticky sidebar on the right. */
export function EditorForm({
  action,
  main,
  side,
}: {
  action: (formData: FormData) => void | Promise<void>;
  main: ReactNode;
  side: ReactNode;
}) {
  return (
    <form action={action} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="space-y-6">{main}</div>
      <aside className="space-y-6 lg:sticky lg:top-8">{side}</aside>
    </form>
  );
}

/** One card of a form, with a title and an optional line under it. */
export function FormSection({
  title,
  description,
  children,
  columns = 2,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  columns?: 1 | 2 | 3;
}) {
  const grid = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" }[columns];
  return (
    <section className="rounded-xl border border-white/10 bg-coal">
      <header className="border-b border-white/10 px-5 py-4">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {description ? <p className="mt-1 text-xs leading-5 text-smoke">{description}</p> : null}
      </header>
      <div className={`grid gap-5 p-5 ${grid}`}>{children}</div>
    </section>
  );
}

/** The sidebar card with the save button and any settings. */
export function SaveCard({
  children,
  button,
  note,
}: {
  children?: ReactNode;
  button: string;
  note?: string;
}) {
  return (
    <section className="rounded-xl border border-white/10 bg-coal p-5">
      {children ? <div className="mb-5 space-y-5">{children}</div> : null}
      <SubmitButton full>{button}</SubmitButton>
      {note ? <p className="mt-3 text-center text-xs text-smoke">{note}</p> : null}
    </section>
  );
}

/**
 * Delete with a second click to confirm. Sits inside the edit form and sends
 * that form (which holds the hidden id) to the delete action instead.
 */
export function DangerZone({
  action,
  label,
  note = "This removes it from the site. It cannot be undone.",
}: {
  action: (formData: FormData) => void | Promise<void>;
  label: string;
  note?: string;
}) {
  return (
    <details className="rounded-xl border border-red-500/20 bg-red-500/[0.04] p-5">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-red-300 light:text-red-700 [&::-webkit-details-marker]:hidden">
        <Trash2 size={15} aria-hidden="true" />
        Delete {label}
      </summary>
      <p className="mt-4 text-xs leading-5 text-smoke">{note}</p>
      <button
        type="submit"
        formAction={action}
        formNoValidate
        className={`${buttonBase} ${buttonTones.danger} mt-3 w-full`}
      >
        Yes, delete {label}
      </button>
    </details>
  );
}
