import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../../lib/db";
import { readId } from "../../../_components/params";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import SkillForm from "../SkillForm";

export default async function EditSkillPage({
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
  const [skill] = await getDb().select().from(schema.skills).where(eq(schema.skills.id, id)).limit(1);
  if (!skill) notFound();

  const { error } = await searchParams;

  return (
    <>
      <PageTitle title={skill.label} back={{ href: "/admin/skills", label: "Skills" }} />
      <Banner error={error} />
      <SkillForm skill={skill} />
    </>
  );
}
