"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

// Main links. The current page is shown in red.
export default function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-0 text-[0.72rem] font-medium uppercase tracking-[0.16em] sm:gap-2">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`block px-1.5 py-2 transition-colors hover:text-blood sm:px-3 ${
                active ? "text-blood" : "text-bone/80"
              }`}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
