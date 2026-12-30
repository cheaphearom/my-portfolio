import "server-only";
import { and, count, ne, sql } from "drizzle-orm";
import { getDb, schema } from "../../../lib/db";

const plans = schema.plans;
const lastDay = sql<string>`coalesce(${plans.endDate}, ${plans.startDate})`;

export type ProjectStats = { total: number; done: number; open: number; overdue: number };

/** Task counts per project name. */
export async function projectStats(today: string): Promise<Map<string, ProjectStats>> {
  const db = getDb();
  const [byStatus, overdue] = await Promise.all([
    db
      .select({ project: plans.project, status: plans.status, n: count() })
      .from(plans)
      .where(ne(plans.project, ""))
      .groupBy(plans.project, plans.status),
    db
      .select({ project: plans.project, n: count() })
      .from(plans)
      .where(and(ne(plans.project, ""), ne(plans.status, "done"), sql`${lastDay} < ${today}`))
      .groupBy(plans.project),
  ]);

  const stats = new Map<string, ProjectStats>();
  const get = (name: string) => {
    let entry = stats.get(name);
    if (!entry) stats.set(name, (entry = { total: 0, done: 0, open: 0, overdue: 0 }));
    return entry;
  };
  for (const row of byStatus) {
    const entry = get(row.project);
    entry.total += row.n;
    if (row.status === "done") entry.done += row.n;
    else entry.open += row.n;
  }
  for (const row of overdue) get(row.project).overdue = row.n;
  return stats;
}
