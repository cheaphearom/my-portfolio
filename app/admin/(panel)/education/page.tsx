import { asc } from "drizzle-orm";
import { GraduationCap, Plus } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import {
  Banner,
  EmptyState,
  LinkButton,
  ListCard,
  ListRow,
  NoDatabase,
  PageTitle,
} from "../../_components/ui";

export default async function EducationPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.education)
    .orderBy(asc(schema.education.sortOrder), asc(schema.education.id));

  return (
    <>
      <PageTitle
        title="Education"
        description="Schools, degrees and certificates shown on the About page."
        action={
          <LinkButton href="/admin/education/new">
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            New entry
          </LinkButton>
        }
      />
      <Banner saved={saved} error={error} />

      {rows.length === 0 ? (
        <EmptyState>No education yet. Use “New entry” to add your first one.</EmptyState>
      ) : (
        <ListCard count={rows.length} singular="entry" plural="entries">
          {rows.map((entry) => (
            <ListRow
              key={entry.id}
              href={`/admin/education/${entry.id}`}
              icon={<GraduationCap size={20} strokeWidth={1.75} />}
              title={entry.degree || entry.school}
              subtitle={entry.degree ? entry.school : entry.notes}
              meta={[entry.startYear, entry.endYear].filter(Boolean).join(" – ")}
            />
          ))}
        </ListCard>
      )}
    </>
  );
}
