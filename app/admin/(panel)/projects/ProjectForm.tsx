import { getProjectIcon, projectIconKeys } from "../../../lib/icons";
import type { ProjectRow } from "../../../lib/db/schema";
import { createProject, deleteProject, updateProject } from "../../actions";
import {
  Checkbox,
  DangerZone,
  EditorForm,
  Field,
  FormSection,
  SaveCard,
  Select,
  TextArea,
} from "../../_components/ui";

// The create and edit pages share this form.
export default function ProjectForm({ project }: { project?: ProjectRow }) {
  const Icon = getProjectIcon(project?.icon ?? "Server");

  return (
    <EditorForm
      action={project ? updateProject : createProject}
      main={
        <>
          {project ? <input type="hidden" name="id" value={project.id} /> : null}

          <FormSection title="Basics" description="The name and the line people see in your project list.">
            <Field label="Title" name="title" defaultValue={project?.title} required />
            <Field
              label="Slug"
              name="slug"
              defaultValue={project?.slug}
              placeholder="made-from-the-title"
              hint="The page address: /work/slug. Leave blank to make it from the title."
            />
            <div className="sm:col-span-2">
              <Field label="Summary" name="summary" defaultValue={project?.summary} hint="One short sentence." />
            </div>
          </FormSection>

          <FormSection title="Story" description="Shown on the project's own page." columns={1}>
            <TextArea
              label="Description"
              name="description"
              rows={7}
              defaultValue={project?.description}
              hint="The problem, your approach and the architecture. Leave a blank line between paragraphs."
            />
            <TextArea
              label="Results"
              name="results"
              rows={4}
              defaultValue={project?.results}
              hint="One result per line. Numbers work best."
            />
          </FormSection>

          <FormSection title="Details">
            <Field label="Tech" name="tech" defaultValue={project?.tech} placeholder="PHP, MySQL, ABA PayWay" hint="Separate with commas." />
            <Field label="Your role" name="role" defaultValue={project?.role} placeholder="Backend developer" />
          </FormSection>

          <FormSection title="Images and links">
            <div className="sm:col-span-2">
              <TextArea
                label="Images"
                name="images"
                rows={3}
                defaultValue={project?.images}
                hint="One per line: a file path such as /images/projects/pos.png, or a full https:// link. The first is the cover."
              />
            </div>
            <Field label="Repository link" name="repoUrl" defaultValue={project?.repoUrl} placeholder="https://github.com/…" />
            <Field label="Live link" name="liveUrl" defaultValue={project?.liveUrl} placeholder="https://…" />
          </FormSection>
        </>
      }
      side={
        <>
          <SaveCard button={project ? "Save changes" : "Create project"} note="The site updates within a minute.">
            <SideFields project={project} Icon={Icon} />
          </SaveCard>
          {project ? <DangerZone action={deleteProject} label="project" /> : null}
        </>
      }
    />
  );
}

function SideFields({
  project,
  Icon,
}: {
  project?: ProjectRow;
  Icon: ReturnType<typeof getProjectIcon>;
}) {
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-night text-blood">
          <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium text-white">{project?.title || "New project"}</p>
          <p className="truncate text-xs text-smoke">{project ? `/work/${project.slug}` : "Not saved yet"}</p>
        </div>
      </div>
      <Checkbox
        label="Published"
        name="published"
        defaultChecked={project?.published ?? true}
        hint="Off keeps it as a draft, hidden from the site."
      />
      <Select label="Icon" name="icon" options={projectIconKeys} defaultValue={project?.icon ?? "Server"} />
      <Field
        label="Sort order"
        name="sortOrder"
        type="number"
        defaultValue={project?.sortOrder ?? 0}
        hint="Lower numbers come first."
      />
    </>
  );
}
