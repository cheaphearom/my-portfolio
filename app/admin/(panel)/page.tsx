import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Mail,
  Wrench,
} from "lucide-react";
import { requireAdmin } from "../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../lib/db";
import { Card, NoDatabase, PageTitle } from "../_components/ui";

export default async function DashboardPage() {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const db = getDb();

  const [[projects], [experience], [education], [skills], [unread], recent] = await Promise.all([
    db.select({ n: count() }).from(schema.projects),
    db.select({ n: count() }).from(schema.experience),
    db.select({ n: count() }).from(schema.education),
    db.select({ n: count() }).from(schema.skills),
    db.select({ n: count() }).from(schema.messages).where(eq(schema.messages.read, false)),
    db
      .select({
        id: schema.messages.id,
        name: schema.messages.name,
        body: schema.messages.body,
        read: schema.messages.read,
        createdAt: schema.messages.createdAt,
      })
      .from(schema.messages)
      .orderBy(desc(schema.messages.createdAt))
      .limit(5),
  ]);

  const unreadCount = unread?.n ?? 0;

  const cards = [
    { href: "/admin/projects", label: "Projects", value: projects?.n ?? 0, icon: FolderKanban },
    { href: "/admin/experience", label: "Experience", value: experience?.n ?? 0, icon: Briefcase },
    { href: "/admin/education", label: "Education", value: education?.n ?? 0, icon: GraduationCap },
    { href: "/admin/skills", label: "Skill groups", value: skills?.n ?? 0, icon: Wrench },
  ];

  return (
    <>
      <PageTitle
        title="Dashboard"
        description="Edit what visitors see on your portfolio. Changes appear on the public site within a minute."
      />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ href, label, value, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group block rounded-xl border border-white/10 bg-coal p-5 transition-colors hover:border-white/20 hover:bg-ash"
            >
              <div className="flex items-center justify-between text-smoke">
                <span className="text-xs font-medium uppercase tracking-[0.12em]">{label}</span>
                <Icon size={16} aria-hidden="true" className="transition-colors group-hover:text-blood" />
              </div>
              <p className="mt-4 font-display text-4xl text-white">{value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <h2 className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <Mail size={16} aria-hidden="true" className="text-smoke" />
            Latest messages
            {unreadCount > 0 ? (
              <span className="rounded-full bg-blood px-2 py-0.5 text-xs font-semibold text-white">
                {unreadCount} unread
              </span>
            ) : null}
          </h2>
          <Link
            href="/admin/messages"
            className="flex items-center gap-1.5 text-sm text-smoke transition-colors hover:text-bone"
          >
            View all
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-smoke">No messages yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {recent.map((message) => (
              <li key={message.id}>
                <Link
                  href="/admin/messages"
                  className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-white/[0.03]"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${message.read ? "bg-white/15" : "bg-blood"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={`truncate text-sm ${message.read ? "text-bone" : "font-semibold text-white"}`}>
                        {message.name}
                        {message.read ? null : <span className="sr-only"> (unread)</span>}
                      </span>
                      <time
                        dateTime={message.createdAt.toISOString()}
                        className="shrink-0 font-mono text-xs text-smoke"
                      >
                        {message.createdAt.toISOString().slice(0, 10)}
                      </time>
                    </span>
                    <span className="mt-1 block truncate text-sm text-smoke">{message.body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
