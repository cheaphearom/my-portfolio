import { CalendarDays } from "lucide-react";
import type { PlanRow } from "../../../lib/db/schema";
import { planPriorities, planStatuses, priorityLabels, rangeLabel, statusLabels } from "../../../lib/planner";
import { createPlan, deletePlan, updatePlan } from "../../actions";
import { DangerZone, EditorForm, Field, FormSection, SaveCard, Select, TextArea } from "../../_components/ui";

// The create and edit pages share this form.
export default function PlanForm({
  plan,
  date,
  project,
  projects,
}: {
  plan?: PlanRow;
  date?: string;
  /** Prefills the project of a new task. */
  project?: string;
  /** Project names to suggest: past planner projects and portfolio projects. */
  projects: string[];
}) {
  return (
    <EditorForm
      action={plan ? updatePlan : createPlan}
      main={
        <>
          {plan ? <input type="hidden" name="id" value={plan.id} /> : null}

          <FormSection title="Task" description="What you plan to do.">
            <div className="sm:col-span-2">
              <Field label="Title" name="title" defaultValue={plan?.title} required placeholder="Fix ABA PayWay callback" />
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Project"
                name="project"
                defaultValue={plan?.project ?? project}
                placeholder="BROWN App API"
                suggestions={projects}
                hint="Any job, client or project. Pick a suggestion or type a new one."
              />
            </div>
            <div className="sm:col-span-2">
              <TextArea
                label="Notes"
                name="notes"
                rows={6}
                defaultValue={plan?.notes}
                hint="Optional. Steps, links or anything to remember."
              />
            </div>
          </FormSection>

          <FormSection title="When" description="Leave the end date empty for a one-day task.">
            <Field label="Date" name="startDate" type="date" defaultValue={plan?.startDate ?? date} required />
            <Field
              label="End date"
              name="endDate"
              type="date"
              defaultValue={plan?.endDate ?? ""}
              hint="For a task that runs over several days."
            />
          </FormSection>
        </>
      }
      side={
        <>
          <SaveCard button={plan ? "Save changes" : "Add task"} note="Only you can see the planner.">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-night text-blood">
                <CalendarDays size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium text-white">{plan?.title || "New task"}</p>
                <p className="truncate text-xs text-smoke">{plan ? rangeLabel(plan) : "Not saved yet"}</p>
              </div>
            </div>
            <Select
              label="Status"
              name="status"
              defaultValue={plan?.status ?? "todo"}
              options={planStatuses}
              labels={statusLabels}
            />
            <Select
              label="Priority"
              name="priority"
              defaultValue={plan?.priority ?? "normal"}
              options={planPriorities}
              labels={priorityLabels}
            />
          </SaveCard>
          {plan ? <DangerZone action={deletePlan} label="task" /> : null}
        </>
      }
    />
  );
}
