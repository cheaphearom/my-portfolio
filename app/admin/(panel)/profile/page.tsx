import { eq } from "drizzle-orm";
import { defaultProfile } from "../../../data";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import {
  Banner,
  Checkbox,
  EditorForm,
  Field,
  FormSection,
  NoDatabase,
  PageTitle,
  SaveCard,
  Select,
  TextArea,
} from "../../_components/ui";
import ImageUploader from "../../_components/ImageUploader";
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
        description="Your name, intro, contact links and the look of the site."
      />
      <Banner saved={saved} error={error} />

      <EditorForm
        action={saveProfile}
        main={
          <>
            <FormSection title="About you" description="Shown at the top of the home and About pages.">
              <Field label="Name" name="name" defaultValue={profile.name} required />
              <Field label="Headline" name="headline" defaultValue={profile.headline} placeholder="Backend developer" />
              <div className="sm:col-span-2">
                <TextArea
                  label="About"
                  name="about"
                  rows={7}
                  defaultValue={profile.about}
                  hint="The first sentence is shown on the home page, the whole text on the About page."
                />
              </div>
            </FormSection>

            <FormSection
              title="Photo"
              description="Your portrait on the home and About pages. A tall photo (about 4:5) on a plain background works best."
            >
              <ImageUploader
                name="photoUrl"
                folder="profile"
                label="Profile photo"
                single
                defaultValue={profile.photoUrl}
                hint="JPG, PNG, WebP or AVIF, up to 10 MB. Remove it to go back to the default photo."
              />
            </FormSection>

            <FormSection title="Contact">
              <Field label="Email" name="email" type="email" defaultValue={profile.email} placeholder="you@example.com" />
              <Field
                label="CV link"
                name="cvUrl"
                defaultValue={profile.cvUrl}
                placeholder="/cv.pdf"
                hint="A file in /public, such as /cv.pdf, or a full https:// link."
              />
            </FormSection>

            <FormSection title="Social links" description="Leave a link empty to hide it on the site.">
              <Field label="GitHub" name="github" defaultValue={profile.github} placeholder="https://github.com/…" />
              <Field label="LinkedIn" name="linkedin" defaultValue={profile.linkedin} placeholder="https://linkedin.com/in/…" />
              <Field label="Telegram" name="telegram" defaultValue={profile.telegram} placeholder="https://t.me/…" />
              <Field label="Facebook" name="facebook" defaultValue={profile.facebook} placeholder="https://facebook.com/…" />
              <Field label="Instagram" name="instagram" defaultValue={profile.instagram} placeholder="https://instagram.com/…" />
            </FormSection>
          </>
        }
        side={
          <SaveCard button="Save profile" note="The site updates within a minute.">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blood">Appearance</p>
            <Select
              label="Site theme"
              name="themeMode"
              options={["dark", "light"]}
              labels={{ dark: "Dark", light: "Light" }}
              defaultValue={profile.themeMode === "light" ? "light" : "dark"}
              hint="What visitors see when they open the site."
            />
            <Checkbox
              label="Let visitors switch theme"
              name="allowThemeSwitch"
              defaultChecked={profile.allowThemeSwitch}
              hint="Shows the sun/moon button. Off shows everyone the theme above."
            />
          </SaveCard>
        }
      />
    </>
  );
}
