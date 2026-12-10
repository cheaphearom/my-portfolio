import { createElement } from "react";
import { asc } from "drizzle-orm";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import { getProjectIcon, projectIconKeys } from "../../../lib/icons";
import type { ProjectRow } from "../../../lib/db/schema";
import {
  AddNew,
  Badge,
  Banner,
  Checkbox,
  EditableItem,
  EmptyState,
  Field,
  FormActions,
  FormSection,
  ItemSummary,
  ListHeader,
  NoDatabase,
  PageTitle,
  Select,
  SubmitButton,
  TextArea,
} from "../../_components/ui";
import {
  createProject,
  deleteProject,
  updateProject,
} from "../../actions";

function ProjectFields({ project }: { project?: ProjectRow }) {
  return (
    <>
      <FormSection title="Basics">
        <Field label="Title" name="title" defaultValue={project?.title} required />
        <Field
          label="Slug"
          name="slug"
          defaultValue={project?.slug}
          hint="Used in the URL: /work/your-slug. Leave blank to generate it from the title."
        />
        <div className="sm:col-span-2">
          <Field label="Summary" name="summary" defaultValue={project?.summary} hint="One line shown in the project list." />
        </div>
      </FormSection>

      <FormSection title="Story" columns={1}>
        <TextArea
          label="Description"
          name="description"
          rows={6}
          defaultValue={project?.description}
          hint="Problem, approach and architecture. Separate paragraphs with a blank line."
        />
        <TextArea
          label="Results"
          name="results"
          rows={3}
          defaultValue={project?.results}
          hint="One result per line, ideally with numbers."
        />
      </FormSection>

      <FormSection title="Details">
        <Field label="Tech" name="tech" defaultValue={project?.tech} placeholder="PHP, MySQL, ABA PayWay" />
        <Field label="Your role" name="role" defaultValue={project?.role} />
      </FormSection>

      <FormSection title="Images and links">
        <div className="sm:col-span-2">
          <TextArea
            label="Images"
            name="images"
            rows={3}
            defaultValue={project?.images}
            hint="One per line: a /path in /public or an https:// URL."
          />
        </div>
        <Field label="Repository link" name="repoUrl" defaultValue={project?.repoUrl} placeholder="https://github.com/…" />
        <Field label="Live link" name="liveUrl" defaultValue={project?.liveUrl} placeholder="https://…" />
      </FormSection>

      <FormSection title="Display" columns={3}>
        <Select label="Icon" name="icon" options={projectIconKeys} defaultValue={project?.icon ?? "Server"} />
        <Field
          label="Sort order"
          name="sortOrder"
          type="number"
          defaultValue={project?.sortOrder ?? 0}
          hint="Lower numbers appear first."
        />
        <div className="flex items-center sm:pt-6">
          <Checkbox label="Published" name="published" defaultChecked={project?.published ?? true} />
        </div>
      </FormSection>
    </>
  );
}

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
      />
      <Banner saved={saved} error={error} />

      <AddNew label="project" defaultOpen={rows.length === 0}>
        <form action={createProject} className="space-y-8">
          <ProjectFields />
          <FormActions>
            <SubmitButton>Create project</SubmitButton>
          </FormActions>
        </form>
      </AddNew>

      <ListHeader count={rows.length} singular="project" plural="projects" />
      <div className="space-y-2">
        {rows.map((project) => (
          <EditableItem
            key={project.id}
            id={project.id}
            deleteAction={deleteProject}
            summary={
              <ItemSummary
                icon={createElement(getProjectIcon(project.icon), { size: 18, strokeWidth: 1.75 })}
                title={project.title}
                subtitle={project.summary || project.tech || `/work/${project.slug}`}
                meta={`#${project.sortOrder}`}
                badges={
                  project.published ? <Badge tone="success">Live</Badge> : <Badge>Draft</Badge>
                }
              />
            }
          >
            <form action={updateProject} className="space-y-8">
              <input type="hidden" name="id" value={project.id} />
              <ProjectFields project={project} />
              <FormActions>
                <SubmitButton>Save changes</SubmitButton>
              </FormActions>
            </form>
          </EditableItem>
        ))}

        {rows.length === 0 ? <EmptyState>No projects yet. Add the first one above.</EmptyState> : null}
      </div>
    </>
  );
}
