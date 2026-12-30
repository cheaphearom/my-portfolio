import Link from "next/link";
import { asc } from "drizzle-orm";
import { CalendarClock, Plus } from "lucide-react";
import { getDb, schema } from "../../../lib/db";
import type { WorkProjectRow } from "../../../lib/db/schema";
import {
  addDays,
  addMonths,
  colorOf,
  daysBetween,
  dayLabel,
  projectStatusLabels,
  type ProjectStatus,
} from "../../../lib/planner";
import { Badge, EmptyState, LinkButton } from "../../_components/ui";
import { ProgressBar, percent } from "./parts";
import { projectStats, type ProjectStats } from "./projectStats";

const statusOrder: Record<string, number> = { active: 0, planning: 1, on_hold: 2, done: 3 };
const filters = { open: "In progress", done: "Done", all: "All" } as const;

export function deadlineText(project: Pick<WorkProjectRow, "dueDate" | "status">, today: string) {
  if (!project.dueDate) return null;
  if (project.status === "done") return { text: `Due ${dayLabel(project.dueDate, "short")}`, late: false };
  const days = daysBetween(today, project.dueDate);
  if (days < 0) return { text: `${-days} day${days === -1 ? "" : "s"} late`, late: true };
  if (days === 0) return { text: "Due today", late: true };
  return { text: `${days} day${days === 1 ? "" : "s"} left`, late: days <= 3 };
}

export function StatusBadge({ status }: { status: string }) {
  const label = projectStatusLabels[status as ProjectStatus] ?? status;
  if (status === "active") return <Badge tone="accent">{label}</Badge>;
  if (status === "done") return <Badge tone="success">{label}</Badge>;
  return <Badge>{label}</Badge>;
}

export default async function ProjectsView({ filter, today }: { filter?: string; today: string }) {
  const show = (filter && filter in filters ? filter : "open") as keyof typeof filters;
  const [all, stats] = await Promise.all([
    getDb().select().from(schema.workProjects).orderBy(asc(schema.workProjects.dueDate), asc(schema.workProjects.name)),
    projectStats(today),
  ]);
  const projects = all
    .filter((p) => (show === "all" ? true : show === "done" ? p.status === "done" : p.status !== "done"))
    .sort((a, b) => (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9));
  const known = new Set(all.map((p) => p.name));
  const unlinked = [...stats.entries()].filter(([name]) => !known.has(name));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Project filter" className="flex gap-1 text-sm">
          {Object.entries(filters).map(([key, label]) => (
            <Link
              key={key}
              href={`/admin/planner?view=projects${key === "open" ? "" : `&pstatus=${key}`}`}
              aria-current={show === key ? "true" : undefined}
              className={`rounded-full px-3 py-1 ring-1 ring-inset transition-colors ${
                show === key ? "bg-blood text-snow ring-blood" : "text-smoke ring-white/15 hover:bg-white/5 hover:text-bone"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <LinkButton href="/admin/planner/projects/new" tone="quiet">
          <Plus size={16} aria-hidden="true" />
          New project
        </LinkButton>
      </div>

      {projects.length === 0 ? (
        <EmptyState>
          {all.length === 0
            ? "No projects yet. Use “New project” to plan your first one."
            : "No projects in this list."}
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} stats={stats.get(project.name)} today={today} />
            </li>
          ))}
        </ul>
      )}

      {all.some((p) => p.startDate || p.dueDate) ? (
        <Timeline projects={all.filter((p) => p.status !== "done" || show !== "open")} today={today} />
      ) : null}

      {unlinked.length ? (
        <section className="mt-8 rounded-xl border border-dashed border-white/15 p-5">
          <h2 className="text-sm font-semibold text-white">Tasks with a project name that isn’t a project yet</h2>
          <p className="mt-1 text-xs text-smoke">Create the project to give it dates, a status and a board.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {unlinked.map(([name, s]) => (
              <li key={name}>
                <Link
                  href={`/admin/planner/projects/new?name=${encodeURIComponent(name)}`}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-bone ring-1 ring-inset ring-white/15 hover:bg-white/5"
                >
                  <Plus size={12} aria-hidden="true" />
                  {name}
                  <span className="text-smoke">· {s.total}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function ProjectCard({ project, stats, today }: { project: WorkProjectRow; stats?: ProjectStats; today: string }) {
  const s = stats ?? { total: 0, done: 0, open: 0, overdue: 0 };
  const deadline = deadlineText(project, today);
  const color = colorOf(project.color);
  return (
    <Link
      href={`/admin/planner/projects/${project.id}`}
      className="group block h-full overflow-hidden rounded-xl border border-white/10 bg-coal transition-colors hover:border-white/20"
    >
      <span className={`block h-1 ${color.swatch}`} aria-hidden="true" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-white group-hover:text-blood">{project.name}</h3>
            <p className="mt-0.5 truncate text-xs text-smoke">{project.client || "No client"}</p>
          </div>
          <StatusBadge status={project.status} />
        </div>

        <div className="mt-4 flex items-baseline justify-between text-xs">
          <span className="text-smoke">
            {s.total ? `${s.done} of ${s.total} task${s.total === 1 ? "" : "s"} done` : "No tasks yet"}
          </span>
          <span className="font-semibold text-white">{percent(s)}%</span>
        </div>
        <ProgressBar value={percent(s)} small />

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-smoke">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock size={13} aria-hidden="true" />
            {project.startDate || project.dueDate
              ? `${project.startDate ? dayLabel(project.startDate, "short") : "…"} – ${
                  project.dueDate ? dayLabel(project.dueDate, "short") : "…"
                }`
              : "No dates"}
          </span>
          {deadline ? (
            <span className={deadline.late ? "font-semibold text-red-300 light:text-red-700" : ""}>{deadline.text}</span>
          ) : null}
          {s.overdue ? (
            <span className="font-semibold text-red-300 light:text-red-700">{s.overdue} overdue</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

/** A six-month bar chart of project date ranges. */
function Timeline({ projects, today }: { projects: WorkProjectRow[]; today: string }) {
  const firstMonth = addMonths(today.slice(0, 7), -1);
  const months = Array.from({ length: 6 }, (_, i) => addMonths(firstMonth, i));
  const start = `${firstMonth}-01`;
  const end = addDays(`${addMonths(firstMonth, 6)}-01`, -1);
  const span = daysBetween(start, end) + 1;
  const pos = (day: string) => Math.min(100, Math.max(0, (daysBetween(start, day) / span) * 100));

  const rows = projects
    .filter((p) => p.startDate || p.dueDate)
    .map((p) => {
      const from = p.startDate ?? p.dueDate!;
      const to = p.dueDate ?? end;
      return { p, from, to, openEnd: !p.dueDate };
    })
    .filter(({ from, to }) => to >= start && from <= end)
    .sort((a, b) => a.from.localeCompare(b.from));

  if (!rows.length) return null;

  return (
    <section className="mt-8 overflow-hidden rounded-xl border border-white/10 bg-coal" aria-label="Project timeline">
      <header className="border-b border-white/10 px-5 py-3">
        <h2 className="text-sm font-semibold text-white">Timeline</h2>
      </header>
      <div className="overflow-x-auto">
        <div className="min-w-[40rem] p-5">
          <div className="grid grid-cols-[9rem_1fr] gap-3">
            <span />
            <div className="grid grid-cols-6 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-smoke">
              {months.map((m, i) => (
                <span key={m} className="border-l border-white/10 pl-1.5">
                  {shortMonth(m)}
                  {i === 0 || m.endsWith("-01") ? ` ${m.slice(0, 4)}` : ""}
                </span>
              ))}
            </div>
            {rows.map(({ p, from, to, openEnd }) => {
              const left = pos(from);
              const width = Math.max(1.5, pos(addDays(to, 1)) - left);
              const color = colorOf(p.color);
              return (
                <div key={p.id} className="contents">
                  <Link
                    href={`/admin/planner/projects/${p.id}`}
                    className="truncate py-1 text-sm text-bone hover:text-blood"
                    title={p.name}
                  >
                    {p.name}
                  </Link>
                  <div className="relative h-8 border-l border-white/10">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 w-px bg-blood/70"
                      style={{ left: `${pos(today)}%` }}
                    />
                    <Link
                      href={`/admin/planner/projects/${p.id}`}
                      title={`${p.name}: ${dayLabel(from, "short")} – ${openEnd ? "no due date" : dayLabel(to, "short")}`}
                      className={`absolute top-1.5 h-5 rounded-md ${color.swatch} ${
                        p.status === "done" ? "opacity-40" : ""
                      } ${openEnd ? "rounded-r-none [mask-image:linear-gradient(90deg,#000_70%,transparent)]" : ""}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-smoke">The thin line marks today. Bars without a due date fade out.</p>
        </div>
      </div>
    </section>
  );
}

function shortMonth(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
}
