import Image from "next/image";
import Link from "next/link";
import { Sparkle } from "lucide-react";

const links = [
  { href: "/about", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/contact", label: "Contact" },
];

// Thin top bar that stays visible while scrolling.
export default function SiteNav() {
  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-50 border-b border-white/10 bg-night/80 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.18em]"
        >
          <Image src="/images/logo-mark.svg" alt="" width={15} height={32} unoptimized priority className="h-8 w-auto" />
          <span>
            <span className="block text-blood">Phearom.dev</span>
            <span className="block text-smoke">Backend developer</span>
          </span>
        </Link>

        <ul className="flex items-center gap-1 text-[0.72rem] font-medium uppercase tracking-[0.16em] sm:gap-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block px-2.5 py-2 text-bone/80 transition-colors hover:text-blood sm:px-3"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <p className="hidden items-center gap-2 text-[0.7rem] uppercase tracking-[0.16em] text-bone/80 md:flex">
          Available for work
          <Sparkle size={14} className="fill-blood text-blood" aria-hidden="true" />
        </p>
      </div>
    </nav>
  );
}
