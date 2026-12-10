import { desc } from "drizzle-orm";
import { requireAdmin } from "../../../lib/auth/session";
import { getDb, hasDatabase, schema } from "../../../lib/db";
import {
  Banner,
  EmptyState,
  NoDatabase,
  PageTitle,
  SubmitButton,
} from "../../_components/ui";
import { deleteMessage, toggleMessageRead } from "../../actions";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  if (!hasDatabase()) return <NoDatabase />;

  const { saved, error } = await searchParams;

  const rows = await getDb()
    .select()
    .from(schema.messages)
    .orderBy(desc(schema.messages.createdAt))
    .limit(200);

  return (
    <>
      <PageTitle
        title="Messages"
        description="Messages sent through the contact form, newest first."
      />
      <Banner saved={saved} error={error} />

      <ul className="space-y-3">
        {rows.map((message) => (
          <li
            key={message.id}
            className={`rounded-xl border bg-coal p-5 ${message.read ? "border-white/10" : "border-blood/50"}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {message.read ? null : (
                  <span className="rounded-full bg-blood px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-white">
                    New
                  </span>
                )}
                <span className="font-semibold text-white">{message.name}</span>
                <a
                  href={`mailto:${message.email}`}
                  className="text-sm text-smoke underline decoration-white/20 underline-offset-4 hover:text-bone"
                >
                  {message.email}
                </a>
              </p>
              <time
                dateTime={message.createdAt.toISOString()}
                className="font-mono text-xs text-smoke"
              >
                {message.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
              </time>
            </div>

            {/* React escapes the text; whitespace-pre-wrap keeps line breaks. */}
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-bone/90">{message.body}</p>

            <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
              <form action={toggleMessageRead}>
                <input type="hidden" name="id" value={message.id} />
                <input type="hidden" name="read" value={String(!message.read)} />
                <SubmitButton tone="quiet">
                  {message.read ? "Mark unread" : "Mark read"}
                </SubmitButton>
              </form>
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={message.id} />
                <SubmitButton tone="danger">Delete</SubmitButton>
              </form>
            </div>
          </li>
        ))}

        {rows.length === 0 ? (
          <li>
            <EmptyState>No messages yet. They appear here when someone uses the contact form.</EmptyState>
          </li>
        ) : null}
      </ul>
    </>
  );
}
