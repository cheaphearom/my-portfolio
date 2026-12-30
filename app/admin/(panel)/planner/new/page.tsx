import { requireAdmin } from "../../../../lib/auth/session";
import { hasDatabase } from "../../../../lib/db";
import { isDay, today } from "../../../../lib/planner";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import PlanForm from "../PlanForm";
import { projectSuggestions } from "../projects";

export default async function NewPlanPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; date?: string; project?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { error, date, project } = await searchParams;
  const day = date && isDay(date) ? date : today();
  const projects = await projectSuggestions();

  return (
    <>
      <PageTitle
        title="New task"
        back={{ href: `/admin/planner?month=${day.slice(0, 7)}&day=${day}`, label: "Planner" }}
      />
      <Banner error={error} />
      <PlanForm date={day} project={project?.slice(0, 100)} projects={projects} />
    </>
  );
}
