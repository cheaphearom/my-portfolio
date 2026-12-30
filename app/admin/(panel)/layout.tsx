import { count, eq } from "drizzle-orm";
import { getDb, hasDatabase, schema } from "../../lib/db";
import { getProfile } from "../../lib/content";
import AdminShell from "../_components/AdminShell";
import { logout } from "../actions";

// No auth check here on purpose: layouts do not re-render on navigation.
// Each page calls requireAdmin() instead. Only the name and unread count are
// read here, and failures fall back so the menu always renders.
async function shellData() {
  let name = "Admin";
  let unread = 0;
  try {
    name = (await getProfile()).name.split(" ")[0] || name;
  } catch {}
  if (hasDatabase()) {
    try {
      const [row] = await getDb()
        .select({ n: count() })
        .from(schema.messages)
        .where(eq(schema.messages.read, false));
      unread = row?.n ?? 0;
    } catch {}
  }
  return { name, unread };
}

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { name, unread } = await shellData();
  return (
    <AdminShell name={name} unread={unread} logout={logout}>
      {children}
    </AdminShell>
  );
}
