import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../../lib/db";
import { readId } from "../../../_components/params";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import ProjectForm from "../ProjectForm";

export default async function EditProjectPage({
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
  const [project] = await getDb().select().from(schema.projects).where(eq(schema.projects.id, id)).limit(1);
  if (!project) notFound();

  const { error } = await searchParams;

  return (
    <>
      <PageTitle title={project.title} back={{ href: "/admin/projects", label: "Projects" }} />
      <Banner error={error} />
      <ProjectForm project={project} />
    </>
  );
}
