import { GraduationCap } from "lucide-react";
import type { EducationRow } from "../../../lib/db/schema";
import { createEducation, deleteEducation, updateEducation } from "../../actions";
import { DangerZone, EditorForm, Field, FormSection, SaveCard, TextArea } from "../../_components/ui";

// The create and edit pages share this form.
export default function EducationForm({ entry }: { entry?: EducationRow }) {
  return (
    <EditorForm
      action={entry ? updateEducation : createEducation}
      main={
        <>
          {entry ? <input type="hidden" name="id" value={entry.id} /> : null}

          <FormSection title="School">
            <Field label="School" name="school" defaultValue={entry?.school} required />
            <Field label="Degree or certificate" name="degree" defaultValue={entry?.degree} placeholder="Bachelor of Software Engineering" />
          </FormSection>

          <FormSection title="Years">
            <Field label="Start year" name="startYear" defaultValue={entry?.startYear} placeholder="2021" />
            <Field label="End year" name="endYear" defaultValue={entry?.endYear} placeholder="2023" />
          </FormSection>

          <FormSection title="Notes" description="Shown next to the school on the About page." columns={1}>
            <TextArea label="What you studied or achieved" name="notes" rows={4} defaultValue={entry?.notes} />
          </FormSection>
        </>
      }
      side={
        <>
          <SaveCard button={entry ? "Save changes" : "Add entry"} note="The site updates within a minute.">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-night text-blood">
                <GraduationCap size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm">
                  <p className="truncate font-medium text-white">{entry?.degree || entry?.school || "New entry"}</p>
                  <p className="truncate text-xs text-smoke">{entry ? entry.school : "Not saved yet"}</p>
                </div>
              </div>
            </div>
            <Field
              label="Sort order"
              name="sortOrder"
              type="number"
              defaultValue={entry?.sortOrder ?? 0}
              hint="Lower numbers come first."
            />
          </SaveCard>
          {entry ? <DangerZone action={deleteEducation} label="entry" /> : null}
        </>
      }
    />
  );
}
