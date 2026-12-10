import { asc } from "drizzle-orm";
import { Wrench, Plus } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import {
  Chips,
  Banner,
  EmptyState,
  LinkButton,
  ListCard,
  ListRow,
  NoDatabase,
  PageTitle,
} from "../../_components/ui";

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.skills)
    .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id));

  return (
    <>
      <PageTitle
        title="Skills"
        description="Grouped skills shown on the home and About pages."
        action={
          <LinkButton href="/admin/skills/new">
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            New group
          </LinkButton>
        }
      />
      <Banner saved={saved} error={error} />

      {rows.length === 0 ? (
        <EmptyState>No skill groups yet. Use “New group” to add the first one.</EmptyState>
      ) : (
        <ListCard count={rows.length} singular="group" plural="groups">
          {rows.map((skill) => (
            <ListRow
              key={skill.id}
              href={`/admin/skills/${skill.id}`}
              icon={<Wrench size={20} strokeWidth={1.75} />}
              title={skill.label}
              subtitle={<Chips items={skill.items} />}
              meta={`Order ${skill.sortOrder}`}
            />
          ))}
        </ListCard>
      )}
    </>
  );
}
