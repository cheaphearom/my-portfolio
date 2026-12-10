import { Wrench } from "lucide-react";
import type { SkillRow } from "../../../lib/db/schema";
import { createSkill, deleteSkill, updateSkill } from "../../actions";
import { DangerZone, EditorForm, Field, FormSection, SaveCard, TextArea } from "../../_components/ui";

// The create and edit pages share this form.
export default function SkillForm({ skill }: { skill?: SkillRow }) {
  return (
    <EditorForm
      action={skill ? updateSkill : createSkill}
      main={
        <>
          {skill ? <input type="hidden" name="id" value={skill.id} /> : null}

          <FormSection title="Skill group" description="For example Backend, Databases or Integrations." columns={1}>
            <Field label="Group name" name="label" defaultValue={skill?.label} required placeholder="Backend" />
            <TextArea
              label="Skills"
              name="items"
              rows={3}
              defaultValue={skill?.items}
              hint="Separate skills with commas, for example: PHP, Laravel, Spring Boot."
            />
          </FormSection>
        </>
      }
      side={
        <>
          <SaveCard button={skill ? "Save changes" : "Add group"} note="The site updates within a minute.">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-night text-blood">
                <Wrench size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm">
                  <p className="truncate font-medium text-white">{skill?.label || "New group"}</p>
                  <p className="truncate text-xs text-smoke">{skill ? "Skill group" : "Not saved yet"}</p>
                </div>
              </div>
            </div>
            <Field
              label="Sort order"
              name="sortOrder"
              type="number"
              defaultValue={skill?.sortOrder ?? 0}
              hint="Lower numbers come first."
            />
          </SaveCard>
          {skill ? <DangerZone action={deleteSkill} label="group" /> : null}
        </>
      }
    />
  );
}
