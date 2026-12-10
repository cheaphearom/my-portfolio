import { requireAdmin } from "../../../../lib/auth/session";
import { hasDatabase } from "../../../../lib/db";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import ProjectForm from "../ProjectForm";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;
  const { error } = await searchParams;

  return (
    <>
      <PageTitle title="New project" back={{ href: "/admin/projects", label: "Projects" }} />
      <Banner error={error} />
      <ProjectForm />
    </>
  );
}
