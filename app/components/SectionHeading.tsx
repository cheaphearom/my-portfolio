import Link from "next/link";
import { ArrowRight } from "lucide-react";

// "SELECTED PROJECTS ———————— VIEW ALL PROJECTS →"
export default function SectionHeading({
  title,
  as: Heading = "h2",
  link,
  className = "",
}: {
  title: string;
  as?: "h1" | "h2";
  link?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}>
      <Heading className="shrink-0 text-xl font-semibold uppercase tracking-[0.06em] md:text-2xl">
        {title}
      </Heading>
      <span aria-hidden="true" className="hidden h-px flex-1 bg-white/15 sm:block" />
      {link ? (
        <Link
          href={link.href}
          className="group ml-auto flex shrink-0 items-center gap-3 text-[0.7rem] uppercase tracking-[0.16em] text-smoke hover:text-bone"
        >
          {link.label}
          <ArrowRight
            size={22}
            strokeWidth={1.25}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      ) : null}
    </div>
  );
}
