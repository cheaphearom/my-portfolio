import type { WorkProjectRow } from "../../../../lib/db/schema";
import { colorOf, projectColorKeys, projectColors, projectStatusLabels, projectStatuses } from "../../../../lib/planner";
import { createWorkProject, deleteWorkProject, updateWorkProject } from "../../../actions";
import { DangerZone, EditorForm, Field, FormSection, SaveCard, Select, TextArea } from "../../../_components/ui";

export default function ProjectForm({ project, name }: { project?: WorkProjectRow; name?: string }) {
  const colorLabels = Object.fromEntries(projectColorKeys.map((key) => [key, projectColors[key].label]));
  return (
    <EditorForm
      action={project ? updateWorkProject : createWorkProject}
      main={
        <>
          {project ? <input type="hidden" name="id" value={project.id} /> : null}
          <FormSection title="Project" description="What it is and who it's for.">
            <Field label="Name" name="name" defaultValue={project?.name ?? name} required placeholder="BROWN App API" />
            <Field label="Client" name="client" defaultValue={project?.client} placeholder="BROWN Coffee" />
            <div className="sm:col-span-2">
              <TextArea
                label="Description"
                name="description"
                rows={5}
                defaultValue={project?.description}
                hint="Optional. Goals, scope, links."
              />
            </div>
          </FormSection>
          <FormSection title="Schedule" description="Both dates are optional. The due date drives the countdown.">
            <Field label="Start date" name="startDate" type="date" defaultValue={project?.startDate ?? ""} />
            <Field label="Due date" name="dueDate" type="date" defaultValue={project?.dueDate ?? ""} />
          </FormSection>
        </>
      }
      side={
        <>
          <SaveCard
            button={project ? "Save project" : "Create project"}
            note={project ? "Renaming also renames it on its tasks." : "Only you can see the planner."}
          >
            <div className="flex items-center gap-3">
              <span className={`size-11 shrink-0 rounded-xl ${colorOf(project?.color ?? "blue").swatch}`} aria-hidden="true" />
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium text-white">{project?.name || name || "New project"}</p>
                <p className="truncate text-xs text-smoke">{project?.client || "No client"}</p>
              </div>
            </div>
            <Select
              label="Status"
              name="status"
              defaultValue={project?.status ?? "active"}
              options={projectStatuses}
              labels={projectStatusLabels}
            />
            <Select label="Colour" name="color" defaultValue={project?.color ?? "blue"} options={projectColorKeys} labels={colorLabels} />
          </SaveCard>
          {project ? (
            <DangerZone
              action={deleteWorkProject}
              label="project"
              note="Deletes the project only. Its tasks stay in the planner. It cannot be undone."
            />
          ) : null}
        </>
      }
    />
  );
}
