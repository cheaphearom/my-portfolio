import { asc } from "drizzle-orm";
import { Briefcase, Plus } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import {
  Badge,
  Banner,
  EmptyState,
  LinkButton,
  ListCard,
  ListRow,
  NoDatabase,
  PageTitle,
} from "../../_components/ui";

export default async function ExperiencePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.experience)
    .orderBy(asc(schema.experience.sortOrder), asc(schema.experience.id));

  return (
    <>
      <PageTitle
        title="Experience"
        description="Your work history, shown as a timeline on the About page."
        action={
          <LinkButton href="/admin/experience/new">
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            New job
          </LinkButton>
        }
      />
      <Banner saved={saved} error={error} />

      {rows.length === 0 ? (
        <EmptyState>No jobs yet. Use “New job” to add your first one.</EmptyState>
      ) : (
        <ListCard count={rows.length} singular="job" plural="jobs">
          {rows.map((entry) => (
            <ListRow
              key={entry.id}
              href={`/admin/experience/${entry.id}`}
              icon={<Briefcase size={20} strokeWidth={1.75} />}
              title={entry.role}
              badges={entry.endDate ? null : <Badge tone="success">Current</Badge>}
              subtitle={[entry.company, entry.location].filter(Boolean).join(" · ")}
              meta={`${entry.startDate || "?"} – ${entry.endDate || "Present"}`}
            />
          ))}
        </ListCard>
      )}
    </>
  );
}
