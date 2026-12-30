import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { requireAdmin } from "../../../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../../../lib/db";
import type { PlanRow } from "../../../../../lib/db/schema";
import { colorOf, dayLabel, planStatuses, rangeLabel, statusLabels, today as getToday } from "../../../../../lib/planner";
import { setPlanStatus } from "../../../../actions";
import { readId } from "../../../../_components/params";
import { Banner, LinkButton, NoDatabase, PageTitle } from "../../../../_components/ui";
import { PlanBadges, ProgressBar, percent, statusDot } from "../../parts";
import { StatusBadge, deadlineText } from "../../ProjectsView";
import ProjectForm from "../ProjectForm";

export default async function WorkProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;
  const id = await readId(params);
  if (!id) notFound();

  const db = getDb();
  const [project] = await db.select().from(schema.workProjects).where(eq(schema.workProjects.id, id)).limit(1);
  if (!project) notFound();

  const tasks = await db
    .select()
    .from(schema.plans)
    .where(eq(schema.plans.project, project.name))
    .orderBy(asc(schema.plans.startDate), asc(schema.plans.id));

  const { error, saved } = await searchParams;
  const today = getToday();
  const done = tasks.filter((t) => t.status === "done").length;
  const overdue = tasks.filter((t) => t.status !== "done" && (t.endDate ?? t.startDate) < today).length;
  const deadline = deadlineText(project, today);
  const self = `/admin/planner/projects/${project.id}`;
  const addHref = `/admin/planner/new?project=${encodeURIComponent(project.name)}`;

  return (
    <>
      <PageTitle
        title={project.name}
        description={project.client ? `Client: ${project.client}` : undefined}
        back={{ href: "/admin/planner?view=projects", label: "Projects" }}
        action={
          <LinkButton href={addHref}>
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            Add task
          </LinkButton>
        }
      />
      <Banner saved={saved} error={error} savedText="Saved." />

      <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-coal px-4 py-3.5 sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-smoke">
              <span className={`size-2 rounded-full ${colorOf(project.color).swatch}`} aria-hidden="true" />
              Progress
            </span>
            <StatusBadge status={project.status} />
          </div>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl text-white">{percent({ done, total: tasks.length })}%</span>
            <span className="text-xs text-smoke">
              {done} of {tasks.length} task{tasks.length === 1 ? "" : "s"} done
            </span>
          </p>
          <ProgressBar value={percent({ done, total: tasks.length })} />
        </div>
        <Stat label="Dates">
          {project.startDate || project.dueDate
            ? `${project.startDate ? dayLabel(project.startDate, "short") : "…"} – ${
                project.dueDate ? dayLabel(project.dueDate, "short") : "…"
              }`
            : "Not set"}
          {deadline ? (
            <span className={`mt-1 block text-xs ${deadline.late ? "font-semibold text-red-300 light:text-red-700" : "text-smoke"}`}>
              {deadline.text}
            </span>
          ) : null}
        </Stat>
        <Stat label="Open tasks">
          {tasks.length - done}
          {overdue ? (
            <span className="mt-1 block text-xs font-semibold text-red-300 light:text-red-700">{overdue} overdue</span>
          ) : null}
        </Stat>
      </section>

      <section aria-label="Task board" className="mb-10 grid gap-4 md:grid-cols-3">
        {planStatuses.map((status, index) => {
          const column = tasks.filter((t) => t.status === status);
          return (
            <div key={status} className="flex min-h-40 flex-col rounded-xl border border-white/10 bg-coal">
              <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <span className={`size-2 rounded-full ${statusDot[status]}`} aria-hidden="true" />
                  {statusLabels[status]}
                </h2>
                <span className="text-xs text-smoke">{column.length}</span>
              </header>
              <ul className="flex-1 space-y-2 p-3">
                {column.map((task) => (
                  <BoardCard
                    key={task.id}
                    task={task}
                    today={today}
                    self={self}
                    prev={planStatuses[index - 1]}
                    next={planStatuses[index + 1]}
                  />
                ))}
                {column.length === 0 ? <li className="px-1 py-4 text-center text-xs text-smoke">Nothing here.</li> : null}
              </ul>
              {status === "todo" ? (
                <Link
                  href={addHref}
                  className="m-3 mt-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/15 py-2 text-xs text-smoke hover:border-white/30 hover:text-bone"
                >
                  <Plus size={13} aria-hidden="true" />
                  Add task
                </Link>
              ) : null}
            </div>
          );
        })}
      </section>

      <h2 className="mb-4 text-lg font-semibold text-white">Project details</h2>
      <ProjectForm project={project} />
    </>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-coal px-4 py-3.5">
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-smoke">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{children}</p>
    </div>
  );
}

function BoardCard({
  task,
  today,
  self,
  prev,
  next,
}: {
  task: PlanRow;
  today: string;
  self: string;
  prev?: string;
  next?: string;
}) {
  const move = (status: string, label: string, icon: React.ReactNode) => (
    <form action={setPlanStatus}>
      <input type="hidden" name="id" value={task.id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="return" value={self} />
      <button
        type="submit"
        title={label}
        aria-label={`${label}: ${task.title}`}
        className="flex size-7 items-center justify-center rounded-md text-smoke ring-1 ring-inset ring-white/10 hover:bg-white/5 hover:text-bone"
      >
        {icon}
      </button>
    </form>
  );
  return (
    <li className="rounded-lg border border-white/10 bg-night p-3">
      <Link
        href={`/admin/planner/${task.id}`}
        className={`block text-sm font-medium hover:text-blood ${task.status === "done" ? "text-smoke line-through" : "text-white"}`}
      >
        {task.title}
      </Link>
      <p className="mt-1 text-xs text-smoke">{rangeLabel(task)}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="flex flex-wrap gap-1.5">
          <PlanBadges plan={task} today={today} showStatus={false} />
        </span>
        <span className="flex gap-1">
          {prev ? move(prev, `Move to ${statusLabels[prev as keyof typeof statusLabels]}`, <ChevronLeft size={14} aria-hidden="true" />) : null}
          {next ? move(next, `Move to ${statusLabels[next as keyof typeof statusLabels]}`, <ChevronRight size={14} aria-hidden="true" />) : null}
        </span>
      </div>
    </li>
  );
}
