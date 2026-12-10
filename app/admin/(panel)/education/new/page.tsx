import { requireAdmin } from "../../../../lib/auth/session";
import { hasDatabase } from "../../../../lib/db";
import { Banner, NoDatabase, PageTitle } from "../../../_components/ui";
import EducationForm from "../EducationForm";

export default async function NewEducationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;
  const { error } = await searchParams;

  return (
    <>
      <PageTitle title="New education" back={{ href: "/admin/education", label: "Education" }} />
      <Banner error={error} />
      <EducationForm />
    </>
  );
}
