import { createElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { canOptimize } from "../lib/images";
import { ArrowRight } from "lucide-react";
import type { ProjectView } from "../lib/content";
import { getProjectIcon } from "../lib/icons";

function Cover({ project }: { project: ProjectView }) {
  const src = project.images[0];

  if (src && canOptimize(src)) {
    return (
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  if (src) {
    // Other remote links are not in next.config remotePatterns, so use a plain img.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  // No screenshot yet: a designed cover built from the project's own data.
  return (
    <div className="grid-lines absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-ash via-coal to-blood/20 p-5">
      <div className="flex items-center justify-between text-[0.6rem] uppercase tracking-[0.2em] text-smoke">
        <span>{project.tech.split(",")[0]?.trim()}</span>
        <span className="size-1.5 rounded-full bg-blood" />
      </div>
      <div>
        {createElement(getProjectIcon(project.icon), {
          size: 40,
          strokeWidth: 1.25,
          "aria-hidden": true,
          className: "mb-4 text-blood transition-transform duration-500 group-hover:-translate-y-1",
        })}
        <p className="max-w-[14ch] font-display text-3xl uppercase leading-none text-bone">
          {project.title}
        </p>
      </div>
    </div>
  );
}

export default function ProjectCards({ items }: { items: ProjectView[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((project, index) => (
        <li
          key={project.slug}
          className="group relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-8 has-[:focus-visible]:outline-blood"
        >
          <div className="relative aspect-[16/10] overflow-hidden border border-white/10 bg-coal">
            <Cover project={project} />
          </div>

          <div className="mt-5 flex items-start gap-4">
            <span className="font-display text-4xl leading-none text-blood">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em]">
                {/* The ::after covers the whole card, so the full card is the link. */}
                <Link
                  href={`/work/${project.slug}`}
                  className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                >
                  {project.title}
                </Link>
              </h3>
              <p className="mt-1 truncate text-xs uppercase tracking-[0.1em] text-smoke">
                {project.tech}
              </p>
            </div>
            <ArrowRight
              size={22}
              strokeWidth={1.25}
              aria-hidden="true"
              className="mt-1 shrink-0 text-smoke transition-all group-hover:translate-x-1 group-hover:text-blood"
            />
          </div>

        </li>
      ))}
    </ul>
  );
}
