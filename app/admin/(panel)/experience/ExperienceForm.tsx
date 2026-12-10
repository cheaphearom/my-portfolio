import { Briefcase } from "lucide-react";
import type { ExperienceRow } from "../../../lib/db/schema";
import { createExperience, deleteExperience, updateExperience } from "../../actions";
import { DangerZone, EditorForm, Field, FormSection, SaveCard, TextArea } from "../../_components/ui";

// The create and edit pages share this form.
export default function ExperienceForm({ entry }: { entry?: ExperienceRow }) {
  return (
    <EditorForm
      action={entry ? updateExperience : createExperience}
      main={
        <>
          {entry ? <input type="hidden" name="id" value={entry.id} /> : null}

          <FormSection title="Job" description="Your title and where you worked.">
            <Field label="Role" name="role" defaultValue={entry?.role} required placeholder="Backend developer" />
            <Field label="Company" name="company" defaultValue={entry?.company} required />
            <div className="sm:col-span-2">
              <Field label="Location" name="location" defaultValue={entry?.location} placeholder="Phnom Penh" />
            </div>
          </FormSection>

          <FormSection title="Dates">
            <Field label="Start" name="startDate" defaultValue={entry?.startDate} placeholder="Mar 2023" />
            <Field label="End" name="endDate" defaultValue={entry?.endDate} placeholder="Present" hint="Leave blank if you still work here." />
          </FormSection>

          <FormSection title="Achievements" description="Shown as a list under the job." columns={1}>
            <TextArea
              label="One per line"
              name="bullets"
              rows={6}
              defaultValue={entry?.bullets}
              hint="Focus on results, for example: Built ABA PayWay checkout handling 5,000 payments a month."
            />
          </FormSection>
        </>
      }
      side={
        <>
          <SaveCard button={entry ? "Save changes" : "Add job"} note="The site updates within a minute.">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-night text-blood">
                <Briefcase size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm">
                  <p className="truncate font-medium text-white">{entry?.role || "New job"}</p>
                  <p className="truncate text-xs text-smoke">{entry ? entry.company : "Not saved yet"}</p>
                </div>
              </div>
            </div>
            <Field
              label="Sort order"
              name="sortOrder"
              type="number"
              defaultValue={entry?.sortOrder ?? 0}
              hint="Lower numbers come first. Use 1 for your latest job."
            />
          </SaveCard>
          {entry ? <DangerZone action={deleteExperience} label="job" /> : null}
        </>
      }
    />
  );
}
