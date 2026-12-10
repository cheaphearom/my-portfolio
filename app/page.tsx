import Image from "next/image";
import {
  Code,
  DatabaseZap,
  Globe,
  Rocket,
  Search,
  ShieldCheck,
  Sparkle,
} from "lucide-react";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";
import SectionHeading from "./components/SectionHeading";
import ProjectCards from "./components/ProjectCards";
import ContactSection from "./components/ContactSection";
import {
  getEducation,
  getExperience,
  getProfile,
  getProjects,
  getSkills,
  type ExperienceView,
} from "./lib/content";
import { canOptimize } from "./lib/images";
import { getPortraitSrc } from "./lib/portrait";
import { siteLocation } from "./data";

// Re-generated in the background at most once a minute; admin saves also
// trigger an immediate refresh via revalidatePath.
export const revalidate = 60;

const steps = [
  { title: "Discover", text: "Understanding the business flow, data and requirements.", Icon: Search },
  { title: "Design", text: "Planning the API, database schema and integrations.", Icon: DatabaseZap },
  { title: "Build", text: "Writing clean, reusable and well-structured code.", Icon: Code },
  { title: "Test", text: "Checking edge cases, payments and data integrity.", Icon: ShieldCheck },
  { title: "Ship", text: "Deploying, monitoring and improving in production.", Icon: Rocket },
];

/** Whole years since the earliest start year found in the experience list. */
function yearsOfExperience(experience: ExperienceView[]): number {
  const years = experience
    .map((job) => Number(job.period.match(/\d{4}/)?.[0]))
    .filter((year) => Number.isFinite(year) && year > 1950);
  if (years.length === 0) return 0;
  return new Date().getFullYear() - Math.min(...years);
}

export default async function Home() {
  const [profile, projects, skills, experience, education] = await Promise.all([
    getProfile(),
    getProjects(),
    getSkills(),
    getExperience(),
    getEducation(),
  ]);

  const portrait = getPortraitSrc(profile.photoUrl);
  const [firstName, ...rest] = profile.name.trim().split(/\s+/);
  const lastName = rest.join(" ");
  const intro = profile.about.split(/(?<=\.)\s/)[0] ?? "";

  const years = yearsOfExperience(experience);
  const companies = new Set(experience.map((job) => job.company)).size;
  const stats = [
    { value: `${years}+`, label: "Years experience", show: years > 0 },
    { value: String(projects.length), label: "Projects built", show: projects.length > 0 },
    { value: String(companies), label: companies === 1 ? "Company" : "Companies", show: companies > 0 },
  ].filter((stat) => stat.show);

  const skillChips = skills.flatMap((group) =>
    group.items
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );

  return (
    <>
      <SiteNav />

      {/* ------------------------------------------------------------ hero */}
      <header className="relative overflow-hidden border-b border-white/10">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <p
            aria-hidden="true"
            className="hero-word pointer-events-none absolute inset-x-0 top-6 text-center text-[clamp(5.5rem,22.5vw,21rem)] uppercase"
          >
            Portfolio
          </p>

          <div className="relative grid min-h-[44rem] grid-cols-1 lg:min-h-[46rem] lg:grid-cols-12">
            {/* portrait */}
            {portrait ? (
              <div className="pointer-events-none relative mx-auto mt-[24vw] h-[30rem] w-full max-w-md sm:mt-40 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[40rem] lg:max-w-xl">
                <div className="hero-glow absolute inset-x-0 bottom-10 top-20" />
                <Image
                  src={portrait}
                  alt={`Portrait of ${profile.name}`}
                  fill
                  priority
                  unoptimized={!canOptimize(portrait)}
                  sizes="(min-width: 1024px) 576px, 90vw"
                  className="hero-photo object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />
              </div>
            ) : null}

            {/* name and intro */}
            <div className="relative z-10 -mt-24 pb-12 lg:col-span-4 lg:mt-0 lg:flex lg:flex-col lg:justify-end lg:pb-16">
              <p className="font-script text-4xl text-bone/90 md:text-5xl">Hello, I’m</p>
              <h1 className="mt-1 font-display text-[clamp(3.5rem,8vw,6.5rem)] uppercase leading-[0.92] text-white">
                {firstName}
                {lastName ? (
                  <>
                    <br />
                    {lastName}
                  </>
                ) : null}
              </h1>
              <p className="mt-5 text-lg font-semibold uppercase tracking-[0.04em] text-blood md:text-xl">
                {profile.headline}
              </p>
              {intro ? (
                <p className="mt-4 max-w-sm text-sm leading-6 text-smoke">{intro}</p>
              ) : null}
              <p className="mt-6 flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.16em] text-bone/80">
                <Globe size={15} className="text-blood" aria-hidden="true" />
                Based in {siteLocation}
              </p>
              {profile.cvUrl ? (
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-block self-start bg-blood px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-snow hover:bg-[#ff2a24]"
                >
                  Download CV
                </a>
              ) : null}
            </div>

            {/* tagline and stats */}
            <div className="relative z-10 pb-14 lg:col-span-3 lg:col-start-10 lg:flex lg:flex-col lg:justify-between lg:pb-16 lg:pt-64">
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-night/40 backdrop-blur">
                  <Sparkle size={16} className="fill-bone text-bone" aria-hidden="true" />
                </span>
                <p className="text-sm leading-6 text-bone/85">
                  Turning business ideas into
                  <br />
                  reliable backend systems.
                </p>
              </div>

              {stats.length > 0 ? (
                <dl className="mt-10 lg:mt-0">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center gap-6 border-b border-white/15 py-5 last:border-b-0"
                    >
                      <dt className="order-2 text-[0.68rem] uppercase leading-5 tracking-[0.16em] text-smoke">
                        {stat.label}
                      </dt>
                      <dd className="order-1 w-20 font-display text-5xl leading-none text-blood">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* ------------------------------------------------------ projects */}
        <section id="work" className="scroll-mt-20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
            <SectionHeading
              title="Selected projects"
              link={{ href: "/work", label: "View all projects" }}
              className="mb-10"
            />
            <ProjectCards items={projects.slice(0, 3)} />
          </div>
        </section>

        {/* ------------------------- education & skills / process / quote */}
        <section id="about" className="scroll-mt-20 border-t border-white/10">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
            <div className="border-white/10 px-4 py-14 sm:px-6 lg:col-span-4 lg:border-r lg:pr-10">
              <h2 className="text-xl font-semibold uppercase tracking-[0.06em] md:text-2xl">
                Education &amp; skills
              </h2>

              {education.length > 0 ? (
                <>
                  <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-blood">
                    Education
                  </h3>
                  <ul className="mt-4 space-y-5 border-b border-white/10 pb-8">
                    {education.map((item) => (
                      <li key={`${item.school}-${item.degree}`} className="flex justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-bone">{item.degree || item.school}</p>
                          {item.degree ? <p className="mt-0.5 text-sm text-smoke">{item.school}</p> : null}
                        </div>
                        {item.period ? (
                          <p className="shrink-0 text-xs text-blood">{item.period}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {skillChips.length > 0 ? (
                <>
                  <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-blood">
                    Skills
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {skillChips.map((skill) => (
                      <li
                        key={skill}
                        className="border border-white/15 px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.12em] text-bone/85"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>

            <div className="border-t border-white/10 px-4 py-14 sm:px-6 lg:col-span-5 lg:border-t-0 lg:px-10">
              <h2 className="text-xl font-semibold uppercase tracking-[0.06em] md:text-2xl">
                Work process
              </h2>
              <ol className="mt-8">
                {steps.map(({ title, text, Icon }, index) => (
                  <li key={title} className="relative flex gap-5 pb-6 last:pb-0">
                    <span className="w-8 pt-2.5 font-display text-2xl leading-none text-blood">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="relative flex flex-col items-center">
                      <span className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-night text-bone">
                        <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      {index < steps.length - 1 ? (
                        <span aria-hidden="true" className="absolute top-11 h-[calc(100%-1.25rem)] w-px bg-blood/60" />
                      ) : null}
                    </span>
                    <div className="pt-1">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-blood">{title}</h3>
                      <p className="mt-1 text-sm text-smoke">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <figure className="panel-red flex flex-col justify-between px-8 py-14 lg:col-span-3">
              <div>
                <span aria-hidden="true" className="font-display text-6xl leading-none text-snow/90">“</span>
                <blockquote className="mt-4 text-xl leading-snug text-snow">
                  Good code is not just how it runs, but how it lasts.
                </blockquote>
                <figcaption className="mt-6 font-script text-4xl text-snow/90">{firstName}</figcaption>
              </div>
              <p className="mt-14 text-xs font-semibold uppercase leading-5 tracking-[0.16em] text-snow/85">
                Let’s build something
                <br />
                great together.
                <Sparkle size={14} className="mt-4 block fill-snow text-snow" aria-hidden="true" />
              </p>
            </figure>
          </div>
        </section>

        <ContactSection id="contact" profile={profile} />
      </main>

      <SiteFooter />
    </>
  );
}
