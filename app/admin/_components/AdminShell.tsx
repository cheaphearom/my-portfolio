"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  Briefcase,
  CalendarDays,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Search,
  User,
  Wrench,
  X,
} from "lucide-react";
import LogoMark from "../../components/LogoMark";
import ThemeToggle from "../../components/ThemeToggle";

const groups = [
  {
    title: "Overview",
    links: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/planner", label: "Planner", icon: CalendarDays },
    ],
  },
  {
    title: "Portfolio",
    links: [
      { href: "/admin/profile", label: "Profile", icon: User },
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/experience", label: "Experience", icon: Briefcase },
      { href: "/admin/education", label: "Education", icon: GraduationCap },
      { href: "/admin/skills", label: "Skills", icon: Wrench },
    ],
  },
  {
    title: "Inbox",
    links: [{ href: "/admin/messages", label: "Messages", icon: Mail }],
  },
];

const allLinks = groups.flatMap((group) => group.links);

// The desktop collapsed state lives in localStorage so it survives reloads.
const sidebarListeners = new Set<() => void>();
function readCollapsed() {
  try {
    return localStorage.getItem("admin-sidebar") === "collapsed";
  } catch {
    return false;
  }
}
function writeCollapsed(value: boolean) {
  try {
    localStorage.setItem("admin-sidebar", value ? "collapsed" : "open");
  } catch {}
  sidebarListeners.forEach((listener) => listener());
}
function subscribeCollapsed(listener: () => void) {
  sidebarListeners.add(listener);
  return () => sidebarListeners.delete(listener);
}

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export default function AdminShell({
  name,
  unread,
  logout,
  children,
}: {
  name: string;
  unread: number;
  logout: () => Promise<void>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shownPath, setShownPath] = useState(pathname);
  const searchRef = useRef<HTMLInputElement>(null);

  // Close the phone drawer and clear the search after navigating.
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setMobileOpen(false);
    setQuery("");
  }

  // "/" focuses the menu search, Escape closes the drawer.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [contenteditable=true]");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        if (readCollapsed()) writeCollapsed(false);
        if (window.innerWidth < 768) setMobileOpen(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleMenu() {
    if (window.innerWidth < 768) {
      setMobileOpen((open) => !open);
      return;
    }
    writeCollapsed(!collapsed);
  }

  const term = query.trim().toLowerCase();
  const filtered = groups
    .map((group) => ({ ...group, links: group.links.filter((link) => link.label.toLowerCase().includes(term)) }))
    .filter((group) => group.links.length);
  const current = allLinks.find((link) => isActive(pathname, link.href));
  const narrow = collapsed && !mobileOpen;

  return (
    <div className="min-h-screen bg-night">
      {/* Sidebar: a drawer on phones, fixed on larger screens, collapsible to icons. */}
      <aside
        className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex flex-col transition-[width,transform] duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${narrow ? "w-[4.5rem]" : "w-64"}`}
        aria-label="Admin menu"
      >
        <div className={`flex h-16 shrink-0 items-center gap-3 border-b border-white/10 ${narrow ? "justify-center px-2" : "px-5"}`}>
          <Link href="/admin" className="flex min-w-0 items-center gap-3" title="Dashboard">
            <LogoMark className="h-7" />
            {narrow ? null : (
              <span className="min-w-0 text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.18em]">
                <span className="block text-white">Phearom.dev</span>
                <span className="block truncate text-smoke">Admin</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="ml-auto rounded-lg p-1.5 text-smoke hover:bg-white/5 hover:text-bone md:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {narrow ? null : (
          <div className="px-4 pt-4">
            <label className="flex items-center gap-2 rounded-lg border border-white/15 bg-black/25 px-3 py-2 text-sm text-smoke focus-within:border-white/40">
              <Search size={15} aria-hidden="true" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && filtered[0]?.links[0]) {
                    window.location.assign(filtered[0].links[0].href);
                  }
                  if (event.key === "Escape") {
                    setQuery("");
                    event.currentTarget.blur();
                  }
                }}
                placeholder="Search menu"
                aria-label="Search menu"
                className="w-full min-w-0 bg-transparent text-bone placeholder:text-smoke focus:outline-none"
              />
              <kbd className="rounded border border-white/15 px-1.5 text-[0.65rem] leading-4 text-smoke">/</kbd>
            </label>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4" aria-label="Admin">
          {filtered.length === 0 ? (
            <p className="px-5 py-2 text-sm text-smoke">No matches.</p>
          ) : null}
          {filtered.map((group) => (
            <div key={group.title} className="mb-4">
              {narrow ? (
                <div className="mx-4 mb-2 border-t border-white/10" aria-hidden="true" />
              ) : (
                <p className="mb-1.5 px-5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-smoke/80">
                  {group.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.links.map(({ href, label, icon: Icon }) => {
                  const active = isActive(pathname, href);
                  const badge = href === "/admin/messages" && unread > 0 ? unread : 0;
                  return (
                    <li key={href} className={active ? "nav-active relative" : "relative"}>
                      <Link
                        href={href}
                        title={narrow ? label : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex items-center gap-3 text-sm transition-colors ${
                          narrow ? "mx-3 justify-center rounded-lg py-2.5" : "ml-3 rounded-l-xl py-2.5 pl-3 pr-4"
                        } ${
                          active
                            ? narrow
                              ? "bg-white/15 font-semibold text-white"
                              : "bg-[var(--admin-page)] font-semibold text-[var(--admin-page-ink)]"
                            : "text-bone/75 hover:bg-white/10 hover:text-white md:mr-3 md:rounded-xl"
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" className={active && !narrow ? "text-blood" : ""} />
                        {narrow ? null : <span className="truncate">{label}</span>}
                        {badge ? (
                          <span
                            className={`rounded-full bg-snow text-[0.65rem] font-semibold text-[#26267a] ${
                              narrow ? "absolute right-1 top-1 size-2" : "ml-auto px-1.5 py-0.5 leading-none"
                            }`}
                          >
                            {narrow ? <span className="sr-only">{badge} unread</span> : badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
        />
      ) : null}

      <div className={`transition-[padding] duration-200 ${collapsed ? "md:pl-[4.5rem]" : "md:pl-64"}`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-white/10 bg-night/90 px-3 backdrop-blur sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen || !collapsed}
            className="rounded-lg p-2 text-smoke hover:bg-white/5 hover:text-bone"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <p className="min-w-0 truncate text-sm font-medium text-bone">
            <span className="hidden text-smoke sm:inline">Admin / </span>
            {current?.label ?? "Admin"}
          </p>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-lg bg-blood px-3 py-2 text-sm font-semibold text-snow hover:brightness-110"
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span className="hidden sm:inline">View site</span>
            </Link>
            <ThemeToggle />
            <div className="hidden items-center gap-2.5 border-l border-white/10 pl-3 sm:flex">
              <span className="text-right leading-tight">
                <span className="block text-sm font-semibold text-white">{name}</span>
                <span className="block text-xs text-smoke">Owner</span>
              </span>
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-blood text-sm font-bold text-snow"
              >
                {name.trim().charAt(0).toUpperCase() || "A"}
              </span>
            </div>
            <form action={logout}>
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="rounded-lg p-2 text-smoke hover:bg-white/5 hover:text-bone"
              >
                <LogOut size={18} aria-hidden="true" />
              </button>
            </form>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-6 md:px-10 md:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
