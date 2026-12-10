import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { canOptimize } from "../../lib/images";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import { getProject, getProjects } from "../../lib/content";

export const revalidate = 60;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary || undefined,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const details = [
    { label: "Role", value: project.role },
    { label: "Tech", value: project.tech },
  ].filter((item) => item.value);

  return (
    <>
      <SiteNav />

      <main className="flex-1">
        <article className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6">
          <Link
            href="/work"
            className="inline-flex items-center gap-3 text-[0.7rem] uppercase tracking-[0.16em] text-smoke hover:text-bone"
          >
            <ArrowLeft size={18} strokeWidth={1.25} aria-hidden="true" />
            All projects
          </Link>

          <h1 className="mt-10 text-balance font-display text-[clamp(3rem,8vw,6rem)] uppercase leading-[0.92] text-white">
            {project.title}
          </h1>

          {project.summary ? (
            <p className="mt-6 max-w-[56ch] text-xl leading-8 text-bone/85">
              {project.summary}
            </p>
          ) : null}

          {details.length > 0 ? (
            <dl className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {details.map((item) => (
                <div key={item.label} className="bg-night p-5">
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-blood">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-sm text-bone/85">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {project.images.length > 0 ? (
            <section className="mt-10 space-y-6" aria-label="Screenshots">
              {project.images.map((src) =>
                canOptimize(src) ? (
                  <div
                    key={src}
                    className="relative aspect-[16/9] overflow-hidden border border-white/10 bg-coal"
                  >
                    <Image
                      src={src}
                      alt={`${project.title} screenshot`}
                      fill
                      sizes="(min-width: 1024px) 976px, 100vw"
                      className="object-contain"
                    />
                  </div>
                ) : (
                  // Other remote links are not in next.config remotePatterns, so use a plain img.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt={`${project.title} screenshot`}
                    loading="lazy"
                    className="w-full border border-white/10 bg-coal"
                  />
                ),
              )}
            </section>
          ) : null}

          {project.description.length > 0 ? (
            <div className="mt-12 space-y-5 text-lg leading-8 text-bone/85">
              {project.description.map((paragraph) => (
                <p key={paragraph} className="max-w-[62ch]">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}

          {project.results.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-xl font-semibold uppercase tracking-[0.06em]">Results</h2>
              <ul className="mt-5 space-y-3 text-bone/85">
                {project.results.map((result) => (
                  <li key={result} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 bg-blood" />
                    {result}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.repoUrl || project.liveUrl ? (
            <div className="mt-12 flex flex-wrap gap-3">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blood px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-snow hover:bg-[#ff2a24]"
                >
                  Live site
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-white/25 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] hover:border-blood hover:text-blood"
                >
                  View code
                </a>
              ) : null}
            </div>
          ) : null}
        </article>
      </main>

      <SiteFooter />
    </>
  );
}
