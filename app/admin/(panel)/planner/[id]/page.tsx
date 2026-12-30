import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../../lib/db";
import { readId } from "../../../_components/params";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import PlanForm from "../PlanForm";
import { projectSuggestions } from "../projects";

export default async function EditPlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const id = await readId(params);
  if (!id) notFound();

  const db = getDb();
  const [[plan], projects] = await Promise.all([
    db.select().from(schema.plans).where(eq(schema.plans.id, id)).limit(1),
    projectSuggestions(),
  ]);
  if (!plan) notFound();

  const { error } = await searchParams;

  return (
    <>
      <PageTitle
        title={plan.title}
        back={{ href: `/admin/planner?month=${plan.startDate.slice(0, 7)}&day=${plan.startDate}`, label: "Planner" }}
      />
      <Banner error={error} />
      <PlanForm plan={plan} projects={projects} />
    </>
  );
}
