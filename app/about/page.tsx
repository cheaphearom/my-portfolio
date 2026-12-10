import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import SectionHeading from "../components/SectionHeading";
import Portrait from "../components/Portrait";
import {
  getEducation,
  getExperience,
  getProfile,
  getSkills,
} from "../lib/content";

export const metadata: Metadata = { title: "About" };

export const revalidate = 60;

export default async function AboutPage() {
  const [profile, skills, experience, education] = await Promise.all([
    getProfile(),
    getSkills(),
    getExperience(),
    getEducation(),
  ]);

  return (
    <>
      <SiteNav />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 md:pt-20">
          <div className="grid items-end gap-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="font-script text-4xl text-bone/90">About me</p>
              <h1 className="mt-2 font-display text-[clamp(3.5rem,9vw,7rem)] uppercase leading-[0.9] text-white">
                {profile.name}
              </h1>
              <p className="mt-5 text-lg font-semibold uppercase tracking-[0.04em] text-blood">
                {profile.headline}
              </p>
              <p className="mt-8 max-w-[58ch] text-lg leading-8 text-bone/85">
                {profile.about}
              </p>

              {profile.cvUrl ? (
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-10 inline-block bg-blood px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-snow hover:bg-[#ff2a24]"
                >
                  Download CV
                </a>
              ) : null}
            </div>

            <Portrait photoUrl={profile.photoUrl} name={profile.name} className="mx-auto w-full max-w-xs md:col-span-4 md:col-start-9" />
          </div>

          {experience.length > 0 ? (
            <section className="mt-24">
              <SectionHeading title="Experience" className="mb-8" />
              <ol>
                {experience.map((job) => (
                  <li
                    key={`${job.company}-${job.role}-${job.period}`}
                    className="grid gap-3 border-b border-white/10 py-7 first:border-t md:grid-cols-12 md:gap-8"
                  >
                    <p className="font-display text-2xl text-blood md:col-span-2">{job.period}</p>
                    <div className="md:col-span-4">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.08em]">{job.role}</h3>
                      <p className="mt-1 text-sm text-smoke">
                        {job.company}
                        {job.location ? ` · ${job.location}` : ""}
                      </p>
                    </div>
                    {job.bullets.length > 0 ? (
                      <ul className="space-y-2 text-sm leading-6 text-bone/80 md:col-span-6">
                        {job.bullets.map((bullet) => (
                          <li key={bullet} className="flex gap-3">
                            <span aria-hidden="true" className="mt-2.5 size-1 shrink-0 bg-blood" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {education.length > 0 ? (
            <section className="mt-20">
              <SectionHeading title="Education" className="mb-8" />
              <ul>
                {education.map((item) => (
                  <li
                    key={`${item.school}-${item.degree}`}
                    className="grid gap-3 border-b border-white/10 py-7 first:border-t md:grid-cols-12 md:gap-8"
                  >
                    <p className="font-display text-2xl text-blood md:col-span-2">{item.period}</p>
                    <div className="md:col-span-4">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.08em]">
                        {item.degree || item.school}
                      </h3>
                      {item.degree ? <p className="mt-1 text-sm text-smoke">{item.school}</p> : null}
                    </div>
                    {item.notes ? (
                      <p className="text-sm leading-6 text-bone/80 md:col-span-6">{item.notes}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {skills.length > 0 ? (
            <section className="mt-20">
              <SectionHeading title="Skills" className="mb-8" />
              <dl className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
                {skills.map((group) => (
                  <div key={group.label} className="bg-night p-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-blood">
                      {group.label}
                    </dt>
                    <dd className="mt-4 flex flex-wrap gap-2">
                      {group.items
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                        .map((item) => (
                          <span
                            key={item}
                            className="border border-white/15 px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.12em] text-bone/85"
                          >
                            {item}
                          </span>
                        ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
