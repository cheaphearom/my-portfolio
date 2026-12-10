import type { Metadata } from "next";

// Keep the whole admin area out of search results.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // .admin-theme keeps the light glass look of the admin portal (globals.css).
  return <div className="admin-theme flex min-h-full flex-1 flex-col">{children}</div>;
}
