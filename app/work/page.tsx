import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import SectionHeading from "../components/SectionHeading";
import ProjectCards from "../components/ProjectCards";
import { getProjects } from "../lib/content";

export const metadata: Metadata = { title: "Work" };

export const revalidate = 60;

export default async function WorkPage() {
  const projects = await getProjects();

  return (
    <>
      <SiteNav />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 md:pt-20">
          <p className="font-script text-4xl text-bone/90">Selected</p>
          <p
            aria-hidden="true"
            className="hero-word -mt-2 text-[clamp(4.5rem,16vw,12rem)] uppercase"
          >
            Work
          </p>

          <SectionHeading as="h1" title="All projects" className="mb-10 mt-10" />
          <ProjectCards items={projects} />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
