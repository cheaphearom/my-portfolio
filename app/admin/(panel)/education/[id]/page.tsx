import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../../lib/db";
import { readId } from "../../../_components/params";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import EducationForm from "../EducationForm";

export default async function EditEducationPage({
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
  const [entry] = await getDb().select().from(schema.education).where(eq(schema.education.id, id)).limit(1);
  if (!entry) notFound();

  const { error } = await searchParams;

  return (
    <>
      <PageTitle title={entry.degree || entry.school} back={{ href: "/admin/education", label: "Education" }} />
      <Banner error={error} />
      <EducationForm entry={entry} />
    </>
  );
}
