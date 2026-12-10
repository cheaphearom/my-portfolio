import { asc } from "drizzle-orm";
import { Briefcase } from "lucide-react";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import type { ExperienceRow } from "../../../lib/db/schema";
import {
  AddNew,
  Badge,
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
  createExperience,
  deleteExperience,
  updateExperience,
} from "../../actions";

function ExperienceFields({ entry }: { entry?: ExperienceRow }) {
  return (
    <>
      <FormSection title="Job">
        <Field label="Role" name="role" defaultValue={entry?.role} required />
        <Field label="Company" name="company" defaultValue={entry?.company} required />
        <Field label="Location" name="location" defaultValue={entry?.location} placeholder="Phnom Penh" />
        <Field
          label="Sort order"
          name="sortOrder"
          type="number"
          defaultValue={entry?.sortOrder ?? 0}
          hint="Lower numbers appear first. Use 1 for your latest job."
        />
      </FormSection>

      <FormSection title="Dates">
        <Field label="Start" name="startDate" defaultValue={entry?.startDate} placeholder="Mar 2023" />
        <Field label="End" name="endDate" defaultValue={entry?.endDate} placeholder="Leave blank for Present" />
      </FormSection>

      <FormSection title="Achievements" columns={1}>
        <TextArea
          label="One per line"
          name="bullets"
          rows={5}
          defaultValue={entry?.bullets}
          hint="Focus on results, for example: Built payment checkout with ABA PayWay serving X transactions a month."
        />
      </FormSection>
    </>
  );
}

export default async function ExperiencePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.experience)
    .orderBy(asc(schema.experience.sortOrder), asc(schema.experience.id));

  return (
    <>
      <PageTitle
        title="Experience"
        description="Your work history, shown as a timeline on the About page."
      />
      <Banner saved={saved} error={error} />

      <AddNew label="experience" defaultOpen={rows.length === 0}>
        <form action={createExperience} className="space-y-8">
          <ExperienceFields />
          <FormActions>
            <SubmitButton>Add entry</SubmitButton>
          </FormActions>
        </form>
      </AddNew>

      <ListHeader count={rows.length} singular="job" plural="jobs" />
      <div className="space-y-2">
        {rows.map((entry) => (
          <EditableItem
            key={entry.id}
            id={entry.id}
            deleteAction={deleteExperience}
            summary={
              <ItemSummary
                icon={<Briefcase size={18} strokeWidth={1.75} />}
                title={entry.role}
                subtitle={[entry.company, entry.location].filter(Boolean).join(" · ")}
                meta={`${entry.startDate || "?"} – ${entry.endDate || "Present"}`}
                badges={entry.endDate ? null : <Badge tone="success">Current</Badge>}
              />
            }
          >
            <form action={updateExperience} className="space-y-8">
              <input type="hidden" name="id" value={entry.id} />
              <ExperienceFields entry={entry} />
              <FormActions>
                <SubmitButton>Save changes</SubmitButton>
              </FormActions>
            </form>
          </EditableItem>
        ))}

        {rows.length === 0 ? <EmptyState>No experience yet. Add your first job above.</EmptyState> : null}
      </div>
    </>
  );
}
