import { createElement } from "react";
import { asc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import { getProjectIcon } from "../../../lib/icons";
import {
  Badge,
  Banner,
  Chips,
  EmptyState,
  LinkButton,
  ListCard,
  ListRow,
  NoDatabase,
  PageTitle,
} from "../../_components/ui";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.projects)
    .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id));

  return (
    <>
      <PageTitle
        title="Projects"
        description="Each project gets its own page at /work/slug. Drafts are hidden from the site."
        action={
          <LinkButton href="/admin/projects/new">
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            New project
          </LinkButton>
        }
      />
      <Banner saved={saved} error={error} />

      {rows.length === 0 ? (
        <EmptyState>No projects yet. Use “New project” to add the first one.</EmptyState>
      ) : (
        <ListCard count={rows.length} singular="project" plural="projects">
          {rows.map((project) => (
            <ListRow
              key={project.id}
              href={`/admin/projects/${project.id}`}
              icon={createElement(getProjectIcon(project.icon), { size: 20, strokeWidth: 1.75 })}
              title={project.title}
              badges={project.published ? <Badge tone="success">Live</Badge> : <Badge>Draft</Badge>}
              subtitle={
                <>
                  <span className="mt-1 block truncate text-sm text-smoke">
                    {project.summary || `/work/${project.slug}`}
                  </span>
                  <Chips items={project.tech} max={4} />
                </>
              }
              meta={`Order ${project.sortOrder}`}
            />
          ))}
        </ListCard>
      )}
    </>
  );
}
