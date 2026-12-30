import Link from "next/link";
import { and, asc, count, eq, gte, inArray, lt, lte, ne, sql, type SQL } from "drizzle-orm";
import { CalendarDays, ChevronLeft, ChevronRight, List, Plus } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import type { PlanRow } from "../../../lib/db/schema";
import {
  addDays,
  addMonths,
  coversDay,
  dayLabel,
  isDay,
  isMonth,
  monthGrid,
  monthLabel,
  planPriorities,
  priorityLabels,
  rangeLabel,
  today as getToday,
} from "../../../lib/planner";
import {
  Banner,
  EmptyState,
  LinkButton,
  ListCard,
  ListRow,
  NoDatabase,
  PageTitle,
} from "../../_components/ui";
import { PanelCard, PlanBadges, PlanItem, statusChip, statusDot } from "./parts";

type Search = {
  view?: string;
  month?: string;
  day?: string;
  from?: string;
  to?: string;
  status?: string;
  project?: string;
  priority?: string;
  saved?: string;
  error?: string;
};

const plans = schema.plans;
// The last day a task covers: its end date, or its start date for a one-day task.
const lastDay = sql<string>`coalesce(${plans.endDate}, ${plans.startDate})`;

export default async function PlannerPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const search = await searchParams;
  const today = getToday();
  const view = search.view === "list" ? "list" : "calendar";
  const db = getDb();

  const [[todo], [doing], [overdue], [dueToday]] = await Promise.all([
    db.select({ n: count() }).from(plans).where(eq(plans.status, "todo")),
    db.select({ n: count() }).from(plans).where(eq(plans.status, "doing")),
    db.select({ n: count() }).from(plans).where(and(ne(plans.status, "done"), lt(lastDay, today))),
    db
      .select({ n: count() })
      .from(plans)
      .where(and(ne(plans.status, "done"), lte(plans.startDate, today), gte(lastDay, today))),
  ]);

  const stats = [
    { label: "To do", value: todo?.n ?? 0, dot: "bg-blood" },
    { label: "In progress", value: doing?.n ?? 0, dot: "bg-amber-400" },
    { label: "Due today", value: dueToday?.n ?? 0, dot: "bg-sky-400" },
    { label: "Overdue", value: overdue?.n ?? 0, dot: "bg-red-500" },
  ];

  const newHref = `/admin/planner/new${isDay(search.day ?? "") ? `?date=${search.day}` : ""}`;

  return (
    <>
      <PageTitle
        title="Planner"
        description="Plan and track all your work. Only you can see this page."
        action={
          <LinkButton href={newHref}>
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            New task
          </LinkButton>
        }
      />
      <Banner saved={search.saved} error={search.error} savedText="Saved." />

      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="rounded-xl border border-white/10 bg-coal px-4 py-3.5">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-smoke">
              <span className={`size-2 rounded-full ${stat.dot}`} aria-hidden="true" />
              {stat.label}
            </p>
            <p className="mt-2 font-display text-3xl text-white">{stat.value}</p>
          </li>
        ))}
      </ul>

      <nav aria-label="Planner view" className="mb-6 inline-flex rounded-lg border border-white/10 bg-coal p-1">
        {[
          { key: "calendar", label: "Calendar", icon: CalendarDays, href: "/admin/planner" },
          { key: "list", label: "List", icon: List, href: "/admin/planner?view=list" },
        ].map(({ key, label, icon: Icon, href }) => (
          <Link
            key={key}
            href={href}
            aria-current={view === key ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm transition-colors ${
              view === key ? "bg-white/10 font-medium text-white" : "text-smoke hover:text-bone"
            }`}
          >
            <Icon size={15} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      {view === "list" ? (
        <ListView search={search} today={today} />
      ) : (
        <CalendarView search={search} today={today} />
      )}
    </>
  );
}

// ------------------------------------------------------------------ calendar

async function CalendarView({ search, today }: { search: Search; today: string }) {
  const month =
    search.month && isMonth(search.month)
      ? search.month
      : search.day && isDay(search.day)
        ? search.day.slice(0, 7)
        : today.slice(0, 7);
  const { days, start, end } = monthGrid(month);
  const selected =
    search.day && isDay(search.day) && search.day >= start && search.day <= end
      ? search.day
      : today.startsWith(month)
        ? today
        : `${month}-01`;

  const db = getDb();
  const [items, overdueItems, upcomingItems] = await Promise.all([
    db
      .select()
      .from(plans)
      .where(and(lte(plans.startDate, end), gte(lastDay, start)))
      .orderBy(asc(plans.startDate), asc(plans.id)),
    db
      .select()
      .from(plans)
      .where(and(ne(plans.status, "done"), lt(lastDay, today)))
      .orderBy(asc(plans.startDate))
      .limit(10),
    db
      .select()
      .from(plans)
      .where(and(ne(plans.status, "done"), gte(plans.startDate, addDays(today, 1)), lte(plans.startDate, addDays(today, 14))))
      .orderBy(asc(plans.startDate))
      .limit(10),
  ]);

  const onDay = (day: string) => items.filter((plan) => coversDay(plan, day));
  const selectedItems = onDay(selected);
  const link = (params: Record<string, string>) => `/admin/planner?${new URLSearchParams(params)}`;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="overflow-hidden rounded-xl border border-white/10 bg-coal">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <h2 className="text-base font-semibold text-white">{monthLabel(month)}</h2>
          <div className="flex items-center gap-1">
            <Link
              href={link({ month: addMonths(month, -1) })}
              aria-label="Previous month"
              className="flex size-8 items-center justify-center rounded-lg text-smoke hover:bg-white/5 hover:text-bone"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </Link>
            <Link
              href={link({ month: today.slice(0, 7), day: today })}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-bone ring-1 ring-inset ring-white/15 hover:bg-white/5"
            >
              Today
            </Link>
            <Link
              href={link({ month: addMonths(month, 1) })}
              aria-label="Next month"
              className="flex size-8 items-center justify-center rounded-lg text-smoke hover:bg-white/5 hover:text-bone"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-7 border-b border-white/10 text-center text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-smoke">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
            <span key={name} className="py-2">
              {name}
            </span>
          ))}
        </div>

        <ol className="grid grid-cols-7">
          {days.map((day) => {
            const dayItems = onDay(day);
            const inMonth = day.startsWith(month);
            const isToday = day === today;
            const isSelected = day === selected;
            return (
              <li
                key={day}
                className={`group relative min-h-14 border-b border-r border-white/10 p-1 [&:nth-child(7n)]:border-r-0 md:min-h-28 md:p-1.5 ${
                  inMonth ? "" : "bg-night/50"
                } ${isSelected ? "bg-blood/[0.06] ring-1 ring-inset ring-blood/60" : ""}`}
              >
                <Link
                  href={link({ month, day })}
                  aria-label={`${dayLabel(day)}, ${dayItems.length} task${dayItems.length === 1 ? "" : "s"}`}
                  aria-current={isToday ? "date" : undefined}
                  className="inline-flex after:absolute after:inset-0 md:after:hidden"
                >
                  <span
                    className={`flex size-6 items-center justify-center rounded-full text-xs ${
                      isToday
                        ? "bg-blood font-semibold text-snow"
                        : inMonth
                          ? "text-bone hover:bg-white/10"
                          : "text-smoke/50"
                    }`}
                  >
                    {Number(day.slice(8))}
                  </span>
                </Link>

                <Link
                  href={`/admin/planner/new?date=${day}`}
                  aria-label={`Add a task on ${dayLabel(day)}`}
                  className="absolute right-1 top-1 hidden size-6 items-center justify-center rounded-md text-smoke hover:bg-white/10 hover:text-bone md:group-hover:flex"
                >
                  <Plus size={14} aria-hidden="true" />
                </Link>

                {dayItems.length > 0 ? (
                  <span className="mt-1 flex flex-wrap gap-0.5 px-0.5 md:hidden" aria-hidden="true">
                    {dayItems.slice(0, 4).map((plan) => (
                      <span key={plan.id} className={`size-1.5 rounded-full ${statusDot[plan.status] ?? "bg-smoke"}`} />
                    ))}
                  </span>
                ) : null}

                <ul className="mt-1 hidden space-y-1 md:block">
                  {dayItems.slice(0, 3).map((plan) => (
                    <li key={plan.id}>
                      <Link
                        href={`/admin/planner/${plan.id}`}
                        title={`${plan.title}${plan.project ? ` · ${plan.project}` : ""}`}
                        className={`block truncate rounded border-l-2 px-1.5 py-0.5 text-[0.7rem] leading-4 transition-opacity hover:opacity-80 ${
                          statusChip[plan.status] ?? statusChip.todo
                        }`}
                      >
                        {plan.priority === "high" ? <span className="mr-0.5 font-bold text-blood">!</span> : null}
                        {plan.title}
                      </Link>
                    </li>
                  ))}
                  {dayItems.length > 3 ? (
                    <li>
                      <Link href={link({ month, day })} className="px-1.5 text-[0.7rem] text-smoke hover:text-bone">
                        +{dayItems.length - 3} more
                      </Link>
                    </li>
                  ) : null}
                </ul>
              </li>
            );
          })}
        </ol>

        <p className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-3 text-xs text-smoke">
          {[
            ["bg-blood", "To do"],
            ["bg-amber-400", "In progress"],
            ["bg-emerald-500", "Done"],
          ].map(([dot, label]) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
              {label}
            </span>
          ))}
        </p>
      </section>

      <aside className="space-y-6">
        <PanelCard
          title={selected === today ? `Today · ${dayLabel(selected, "short")}` : dayLabel(selected)}
          action={
            <Link
              href={`/admin/planner/new?date=${selected}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-blood hover:underline"
            >
              <Plus size={13} aria-hidden="true" />
              Add
            </Link>
          }
        >
          {selectedItems.length ? (
            <ul className="divide-y divide-white/10">
              {selectedItems.map((plan) => (
                <PlanItem key={plan.id} plan={plan} today={today} day={selected} />
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-sm text-smoke">Nothing planned for this day.</p>
          )}
        </PanelCard>

        {overdueItems.length ? (
          <PanelCard title={<span className="text-red-300 light:text-red-700">Overdue</span>}>
            <ul className="divide-y divide-white/10">
              {overdueItems.map((plan) => (
                <PlanItem key={plan.id} plan={plan} today={today} day={selected} />
              ))}
            </ul>
          </PanelCard>
        ) : null}

        <PanelCard title="Next 14 days">
          {upcomingItems.length ? (
            <ul className="divide-y divide-white/10">
              {upcomingItems.map((plan) => (
                <PlanItem key={plan.id} plan={plan} today={today} day={selected} />
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-sm text-smoke">Nothing coming up.</p>
          )}
        </PanelCard>
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------- list

const statusFilters = {
  open: "Open (to do + in progress)",
  all: "All",
  todo: "To do",
  doing: "In progress",
  done: "Done",
} as const;

async function ListView({ search, today }: { search: Search; today: string }) {
  const from = search.from && isDay(search.from) ? search.from : "";
  const to = search.to && isDay(search.to) ? search.to : "";
  const status = (search.status && search.status in statusFilters ? search.status : "open") as keyof typeof statusFilters;
  const project = (search.project ?? "").trim().slice(0, 100);
  const priority = planPriorities.find((value) => value === search.priority) ?? "";

  // Range, project and priority filters. Progress counts every status inside them.
  const scope: SQL[] = [];
  // A task matches when any of its days falls inside From–To.
  if (from) scope.push(gte(lastDay, from));
  if (to) scope.push(lte(plans.startDate, to));
  if (project) scope.push(eq(plans.project, project));
  if (priority) scope.push(eq(plans.priority, priority));

  const where = [...scope];
  if (status === "open") where.push(inArray(plans.status, ["todo", "doing"]));
  else if (status !== "all") where.push(eq(plans.status, status));

  const db = getDb();
  const [rows, projectRows, progressRows] = await Promise.all([
    db
      .select()
      .from(plans)
      .where(where.length ? and(...where) : undefined)
      .orderBy(asc(plans.startDate), asc(plans.id))
      .limit(500),
    db
      .selectDistinct({ name: plans.project })
      .from(plans)
      .where(ne(plans.project, ""))
      .orderBy(asc(plans.project)),
    db
      .select({ project: plans.project, status: plans.status, n: count() })
      .from(plans)
      .where(scope.length ? and(...scope) : undefined)
      .groupBy(plans.project, plans.status),
  ]);

  const progress = new Map<string, { done: number; total: number }>();
  for (const row of progressRows) {
    const entry = progress.get(row.project) ?? { done: 0, total: 0 };
    entry.total += row.n;
    if (row.status === "done") entry.done += row.n;
    progress.set(row.project, entry);
  }
  const overall = [...progress.values()].reduce(
    (sum, entry) => ({ done: sum.done + entry.done, total: sum.total + entry.total }),
    { done: 0, total: 0 },
  );
  const byProject = [...progress.entries()].sort(
    ([a, x], [b, y]) => y.total - x.total || a.localeCompare(b),
  );

  const monthStart = `${today.slice(0, 7)}-01`;
  const monthEnd = addDays(`${addMonths(today.slice(0, 7), 1)}-01`, -1);
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const weekStart = addDays(today, -weekday);
  const presets = [
    { label: "Today", from: today, to: today },
    { label: "This week", from: weekStart, to: addDays(weekStart, 6) },
    { label: "2-week sprint", from: weekStart, to: addDays(weekStart, 13) },
    { label: "This month", from: monthStart, to: monthEnd },
    { label: "Next 30 days", from: today, to: addDays(today, 30) },
  ];
  const keep = { status, project, priority };
  const presetHref = (range: { from: string; to: string }) =>
    `/admin/planner?${new URLSearchParams({
      view: "list",
      ...range,
      ...Object.fromEntries(Object.entries(keep).filter(([, value]) => value)),
    })}`;

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-white/10 bg-night px-3 py-2 text-sm text-bone focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/25";
  const labelClass = "block text-xs font-medium text-smoke";
  const filtered = Boolean(from || to || status !== "open" || project || priority);

  return (
    <>
      <form
        method="get"
        action="/admin/planner"
        className="mb-6 rounded-xl border border-white/10 bg-coal p-4"
        aria-label="Filter tasks"
      >
        <input type="hidden" name="view" value="list" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
          <label className={labelClass}>
            From
            <input type="date" name="from" defaultValue={from} max={to || undefined} className={inputClass} />
          </label>
          <label className={labelClass}>
            To
            <input type="date" name="to" defaultValue={to} min={from || undefined} className={inputClass} />
          </label>
          <label className={labelClass}>
            Status
            <select name="status" defaultValue={status} className={inputClass}>
              {Object.entries(statusFilters).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Project
            <select name="project" defaultValue={project} className={inputClass}>
              <option value="">All projects</option>
              {projectRows.map(({ name }) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Priority
            <select name="priority" defaultValue={priority} className={inputClass}>
              <option value="">Any</option>
              {planPriorities.map((value) => (
                <option key={value} value={value}>
                  {priorityLabels[value]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="rounded-lg bg-blood px-4 py-2 text-sm font-semibold text-snow hover:brightness-110"
            >
              Filter
            </button>
            {filtered ? (
              <Link
                href="/admin/planner?view=list"
                className="rounded-lg px-3 py-2 text-sm text-smoke ring-1 ring-inset ring-white/15 hover:bg-white/5 hover:text-bone"
              >
                Clear
              </Link>
            ) : null}
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-smoke">
          Quick range:
          {presets.map((preset) => {
            const active = preset.from === from && preset.to === to;
            return (
              <Link
                key={preset.label}
                href={presetHref({ from: preset.from, to: preset.to })}
                aria-current={active ? "true" : undefined}
                className={`rounded-full px-2.5 py-1 ring-1 ring-inset transition-colors ${
                  active ? "bg-blood text-snow ring-blood" : "ring-white/15 hover:bg-white/5 hover:text-bone"
                }`}
              >
                {preset.label}
              </Link>
            );
          })}
        </p>
      </form>

      {overall.total > 0 ? (
        <section className="mb-6 rounded-xl border border-white/10 bg-coal p-5" aria-label="Progress">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Progress{from || to ? ` · ${from ? rangeLabel({ startDate: from, endDate: to || null }) : `until ${rangeLabel({ startDate: to, endDate: null })}`}` : " · all dates"}
              </h2>
              <p className="mt-1 text-xs text-smoke">
                {overall.done} of {overall.total} task{overall.total === 1 ? "" : "s"} done
                {overall.total - overall.done > 0 ? ` · ${overall.total - overall.done} left` : " · all complete"}
              </p>
            </div>
            <p className="font-display text-3xl text-white">{percent(overall)}%</p>
          </div>
          <ProgressBar value={percent(overall)} />

          {byProject.length > 1 ? (
            <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {byProject.map(([name, entry]) => (
                <li key={name || "-"}>
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="truncate font-medium text-bone">{name || "No project"}</span>
                    <span className="shrink-0 text-smoke">
                      {entry.done}/{entry.total} · {percent(entry)}%
                    </span>
                  </div>
                  <ProgressBar value={percent(entry)} small />
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState>{filtered ? "No tasks match these filters." : "No open tasks. Use “New task” to plan your work."}</EmptyState>
      ) : (
        <ListCard count={rows.length} singular="task" plural="tasks">
          {rows.map((plan: PlanRow) => (
            <ListRow
              key={plan.id}
              href={`/admin/planner/${plan.id}`}
              icon={
                <span className={`size-2.5 rounded-full ${statusDot[plan.status] ?? "bg-smoke"}`} aria-hidden="true" />
              }
              title={<span className={plan.status === "done" ? "text-smoke line-through" : ""}>{plan.title}</span>}
              badges={<PlanBadges plan={plan} today={today} />}
              subtitle={plan.project || "No project"}
              meta={rangeLabel(plan)}
            />
          ))}
        </ListCard>
      )}
    </>
  );
}

function percent({ done, total }: { done: number; total: number }) {
  return total ? Math.round((done / total) * 100) : 0;
}

function ProgressBar({ value, small = false }: { value: number; small?: boolean }) {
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
