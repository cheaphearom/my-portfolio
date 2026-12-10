import { requireAdmin } from "../../../../lib/auth/session";
import { hasDatabase } from "../../../../lib/db";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import ExperienceForm from "../ExperienceForm";

export default async function NewExperiencePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;
  const { error } = await searchParams;

  return (
    <>
      <PageTitle title="New job" back={{ href: "/admin/experience", label: "Experience" }} />
      <Banner error={error} />
      <ExperienceForm />
    </>
  );
}
