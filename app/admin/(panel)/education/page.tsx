import { asc } from "drizzle-orm";
import { GraduationCap } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import type { EducationRow } from "../../../lib/db/schema";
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
  TextArea,
} from "../../_components/ui";
import {
  createEducation,
  deleteEducation,
  updateEducation,
} from "../../actions";

function EducationFields({ entry }: { entry?: EducationRow }) {
  return (
    <>
      <FormSection title="School">
        <Field label="School" name="school" defaultValue={entry?.school} required />
        <Field label="Degree / certificate" name="degree" defaultValue={entry?.degree} />
      </FormSection>

      <FormSection title="Years" columns={3}>
        <Field label="Start year" name="startYear" defaultValue={entry?.startYear} placeholder="2021" />
        <Field label="End year" name="endYear" defaultValue={entry?.endYear} placeholder="2023" />
        <Field label="Sort order" name="sortOrder" type="number" defaultValue={entry?.sortOrder ?? 0} />
      </FormSection>

      <FormSection title="Notes" columns={1}>
        <TextArea label="What you studied or achieved" name="notes" rows={3} defaultValue={entry?.notes} />
      </FormSection>
    </>
  );
}

export default async function EducationPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.education)
    .orderBy(asc(schema.education.sortOrder), asc(schema.education.id));

  return (
    <>
      <PageTitle
        title="Education"
        description="Schools, degrees and certifications shown on the About page."
      />
      <Banner saved={saved} error={error} />

      <AddNew label="education" defaultOpen={rows.length === 0}>
        <form action={createEducation} className="space-y-8">
          <EducationFields />
          <FormActions>
            <SubmitButton>Add entry</SubmitButton>
          </FormActions>
        </form>
      </AddNew>

      <ListHeader count={rows.length} singular="entry" plural="entries" />
      <div className="space-y-2">
        {rows.map((entry) => (
          <EditableItem
            key={entry.id}
            id={entry.id}
            deleteAction={deleteEducation}
            summary={
              <ItemSummary
                icon={<GraduationCap size={18} strokeWidth={1.75} />}
                title={entry.degree || entry.school}
                subtitle={entry.degree ? entry.school : entry.notes}
                meta={[entry.startYear, entry.endYear].filter(Boolean).join(" – ")}
              />
            }
          >
            <form action={updateEducation} className="space-y-8">
              <input type="hidden" name="id" value={entry.id} />
              <EducationFields entry={entry} />
              <FormActions>
                <SubmitButton>Save changes</SubmitButton>
              </FormActions>
            </form>
          </EditableItem>
        ))}

        {rows.length === 0 ? <EmptyState>No education yet. Add your first entry above.</EmptyState> : null}
      </div>
    </>
  );
}
