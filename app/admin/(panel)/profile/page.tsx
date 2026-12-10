import { eq } from "drizzle-orm";
import { defaultProfile } from "../../../data";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import {
  Banner,
  Checkbox,
  Field,
  FormActions,
  FormSection,
  NoDatabase,
  PageTitle,
  Select,
  SubmitButton,
  TextArea,
} from "../../_components/ui";
import { saveProfile } from "../../actions";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const [row] = await getDb()
    .select()
    .from(schema.profile)
    .where(eq(schema.profile.id, 1))
    .limit(1);
  const profile = row ?? { ...defaultProfile };

  return (
    <>
      <PageTitle
        title="Profile"
        description="Your name, intro text, contact links and the look of the site. Empty links are hidden on the site."
      />
      <Banner saved={saved} error={error} />

      <form action={saveProfile} className="space-y-8 rounded-xl border border-white/10 bg-coal p-6">
        <FormSection title="About you">
          <Field label="Name" name="name" defaultValue={profile.name} required />
          <Field label="Headline" name="headline" defaultValue={profile.headline} placeholder="Backend developer" />
          <div className="sm:col-span-2">
            <TextArea
              label="About"
              name="about"
              rows={6}
              defaultValue={profile.about}
              hint="The first sentence is shown on the home page; the whole text on the About page."
            />
          </div>
        </FormSection>

        <FormSection title="Contact">
          <Field label="Email" name="email" type="email" defaultValue={profile.email} />
          <Field
            label="CV link"
            name="cvUrl"
            defaultValue={profile.cvUrl}
            placeholder="/cv.pdf"
            hint="A file in /public (for example /cv.pdf) or a full https:// link."
          />
        </FormSection>

        <FormSection title="Social links">
          <Field label="GitHub" name="github" defaultValue={profile.github} placeholder="https://github.com/…" />
          <Field label="LinkedIn" name="linkedin" defaultValue={profile.linkedin} placeholder="https://linkedin.com/in/…" />
          <Field label="Telegram" name="telegram" defaultValue={profile.telegram} placeholder="https://t.me/…" />
          <Field label="Facebook" name="facebook" defaultValue={profile.facebook} placeholder="https://facebook.com/…" />
          <Field label="Instagram" name="instagram" defaultValue={profile.instagram} placeholder="https://instagram.com/…" />
        </FormSection>

        <FormSection title="Appearance">
          <Select
            label="Site theme"
            name="themeMode"
            options={["dark", "light"]}
            labels={{ dark: "Dark", light: "Light" }}
            defaultValue={profile.themeMode === "light" ? "light" : "dark"}
            hint="What visitors see when they open the site."
          />
          <div className="sm:pt-6">
            <Checkbox
              label="Let visitors switch theme"
              name="allowThemeSwitch"
              defaultChecked={profile.allowThemeSwitch}
              hint="Shows the sun/moon button on the site. Turn off to show everyone the theme above. The admin always keeps its own switch."
            />
          </div>
        </FormSection>

        <FormActions>
          <SubmitButton>Save profile</SubmitButton>
        </FormActions>
      </form>
    </>
  );
}
