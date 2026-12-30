import Link from "next/link";
import { Check, RotateCcw } from "lucide-react";
import type { PlanRow } from "../../../lib/db/schema";
import { rangeLabel, statusLabels, type PlanStatus } from "../../../lib/planner";
import { setPlanStatus } from "../../actions";
import { Badge } from "../../_components/ui";

export const statusDot: Record<string, string> = {
  todo: "bg-blood",
  doing: "bg-amber-400",
  done: "bg-emerald-500",
};

export const statusChip: Record<string, string> = {
  todo: "border-blood bg-blood/10 text-bone",
  doing: "border-amber-400 bg-amber-400/10 text-bone",
  done: "border-emerald-500 bg-emerald-500/10 text-smoke line-through",
};

export function PlanBadges({
  plan,
  today,
  showStatus = true,
}: {
  plan: PlanRow;
  today: string;
  showStatus?: boolean;
}) {
  const overdue = plan.status !== "done" && (plan.endDate ?? plan.startDate) < today;
  return (
    <>
      {plan.priority === "high" ? <Badge tone="accent">High</Badge> : null}
      {showStatus && plan.status === "done" ? <Badge tone="success">Done</Badge> : null}
      {showStatus && plan.status === "doing" ? <Badge>In progress</Badge> : null}
      {overdue ? (
        <span className="inline-flex shrink-0 items-center rounded-full bg-red-500/15 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-red-300 light:text-red-700">
          Overdue
        </span>
      ) : null}
    </>
  );
}

/** A task in the side panel, with a one-click done / reopen button. */
export function PlanItem({ plan, today, day }: { plan: PlanRow; today: string; day: string }) {
  const done = plan.status === "done";
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <form action={setPlanStatus} className="pt-0.5">
        <input type="hidden" name="id" value={plan.id} />
        <input type="hidden" name="status" value={done ? "todo" : "done"} />
        <input type="hidden" name="day" value={day} />
        <button
          type="submit"
          title={done ? "Mark as not done" : "Mark as done"}
          aria-label={`${done ? "Reopen" : "Complete"} ${plan.title}`}
          className={`flex size-5 items-center justify-center rounded-md border transition-colors ${
            done
              ? "border-emerald-500 bg-emerald-500 text-snow hover:bg-emerald-600"
              : "border-white/25 text-transparent hover:border-emerald-500 hover:text-emerald-500"
          }`}
        >
          {done ? <RotateCcw size={11} strokeWidth={3} /> : <Check size={12} strokeWidth={3} />}
        </button>
      </form>
      <div className="min-w-0 flex-1">
        <Link
          href={`/admin/planner/${plan.id}`}
          className={`block truncate text-sm font-medium hover:text-blood ${done ? "text-smoke line-through" : "text-white"}`}
        >
          {plan.title}
        </Link>
        <p className="mt-0.5 truncate text-xs text-smoke">
          {[plan.project, rangeLabel(plan), statusLabels[plan.status as PlanStatus]].filter(Boolean).join(" · ")}
        </p>
        <span className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
          <PlanBadges plan={plan} today={today} showStatus={false} />
        </span>
      </div>
    </li>
  );
}

export function PanelCard({
  title,
  action,
  children,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-coal">
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export function percent({ done, total }: { done: number; total: number }) {
  return total ? Math.round((done / total) * 100) : 0;
}

export function ProgressBar({ value, small = false }: { value: number; small?: boolean }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`mt-2 overflow-hidden rounded-full bg-white/10 ${small ? "h-1.5" : "h-2.5"}`}
    >
      <div
        className={`h-full rounded-full ${value === 100 ? "bg-emerald-500" : "bg-blood"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
