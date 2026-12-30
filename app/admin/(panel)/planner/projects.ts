import "server-only";
import { asc, ne } from "drizzle-orm";
import { getDb, schema } from "../../../lib/db";

/** Project names to suggest: planner projects, names used on tasks, then portfolio project titles. */
export async function projectSuggestions(): Promise<string[]> {
  const db = getDb();
  const [work, used, portfolio] = await Promise.all([
    db.select({ name: schema.workProjects.name }).from(schema.workProjects).orderBy(asc(schema.workProjects.name)),
    db
      .selectDistinct({ name: schema.plans.project })
      .from(schema.plans)
      .where(ne(schema.plans.project, ""))
      .orderBy(asc(schema.plans.project)),
    db
      .select({ name: schema.projects.title })
      .from(schema.projects)
      .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id)),
  ]);
  return [...new Set([...work, ...used, ...portfolio].map((row) => row.name))];
}
