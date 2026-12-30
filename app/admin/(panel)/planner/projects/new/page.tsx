import { requireAdmin } from "../../../../../lib/auth/session";
import { hasDatabase } from "../../../../../lib/db";
import { Banner, NoDatabase, PageTitle } from "../../../../_components/ui";
import ProjectForm from "../ProjectForm";

export default async function NewWorkProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; name?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;
  const { error, name } = await searchParams;
  return (
    <>
      <PageTitle title="New project" back={{ href: "/admin/planner?view=projects", label: "Projects" }} />
      <Banner error={error} />
      <ProjectForm name={name?.slice(0, 100)} />
    </>
  );
}
