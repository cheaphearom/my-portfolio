import { requireAdmin } from "../../../../lib/auth/session";
import { hasDatabase } from "../../../../lib/db";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import SkillForm from "../SkillForm";

export default async function NewSkillPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;
  const { error } = await searchParams;

  return (
    <>
      <PageTitle title="New skill group" back={{ href: "/admin/skills", label: "Skills" }} />
      <Banner error={error} />
      <SkillForm />
    </>
  );
}
