import { asc } from "drizzle-orm";
import { Wrench } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import type { SkillRow } from "../../../lib/db/schema";
import {
  AddNew,
  Banner,
  EditableItem,
  EmptyState,
  Field,
  FormActions,
  FormSection,
  ItemSummary,
  ListHeader,
  NoDatabase,
  PageTitle,
  SubmitButton,
} from "../../_components/ui";
import { createSkill, deleteSkill, updateSkill } from "../../actions";

function SkillFields({ skill }: { skill?: SkillRow }) {
  return (
    <FormSection title="Skill group" columns={1}>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Group name" name="label" defaultValue={skill?.label} required placeholder="Backend" />
        <Field label="Sort order" name="sortOrder" type="number" defaultValue={skill?.sortOrder ?? 0} />
      </div>
      <Field
        label="Skills"
        name="items"
        defaultValue={skill?.items}
        placeholder="PHP, Laravel, Spring Boot"
        hint="Separate skills with commas."
      />
    </FormSection>
  );
}

function SkillChips({ items }: { items: string }) {
  const list = items
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {list.map((item) => (
        <span
          key={item}
          className="rounded-md border border-white/10 bg-night px-2 py-0.5 text-[0.7rem] text-bone/85"
        >
          {item}
        </span>
      ))}
    </span>
  );
}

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
        description="Grouped skills shown on the home and About pages. Suggested groups: Backend, APIs and auth, Databases, DevOps, Frontend."
      />
      <Banner saved={saved} error={error} />

      <AddNew label="skill group" defaultOpen={rows.length === 0}>
        <form action={createSkill} className="space-y-8">
          <SkillFields />
          <FormActions>
            <SubmitButton>Add group</SubmitButton>
          </FormActions>
        </form>
      </AddNew>

      <ListHeader count={rows.length} singular="group" plural="groups" />
      <div className="space-y-2">
        {rows.map((skill) => (
          <EditableItem
            key={skill.id}
            id={skill.id}
            deleteAction={deleteSkill}
            summary={
              <ItemSummary
                icon={<Wrench size={18} strokeWidth={1.75} />}
                title={skill.label}
                subtitle={<SkillChips items={skill.items} />}
                meta={`#${skill.sortOrder}`}
              />
            }
          >
            <form action={updateSkill} className="space-y-8">
              <input type="hidden" name="id" value={skill.id} />
              <SkillFields skill={skill} />
              <FormActions>
                <SubmitButton>Save changes</SubmitButton>
              </FormActions>
            </form>
          </EditableItem>
        ))}

        {rows.length === 0 ? <EmptyState>No skill groups yet. Add the first one above.</EmptyState> : null}
      </div>
    </>
  );
}
