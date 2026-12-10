import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import AdminNav from "../_components/AdminNav";
import { logout } from "../actions";

// No auth check here on purpose: layouts do not re-render on navigation.
// Each page calls requireAdmin() instead.

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3">
      <Image src="/images/logo-mark.svg" alt="" width={15} height={32} unoptimized className="h-7 w-auto" />
      <span className="text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.18em]">
        <span className="block text-blood">Phearom.dev</span>
        <span className="block text-smoke">Admin</span>
      </span>
    </Link>
  );
}

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 z-40 border-b border-white/10 bg-coal/95 backdrop-blur md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex flex-col gap-4 px-4 py-4 md:h-full md:gap-8 md:px-4 md:py-6">
          <div className="flex items-center justify-between md:block md:px-2">
            <Brand />
            {/* On small screens the site and sign-out links sit next to the logo. */}
            <div className="flex items-center gap-1 md:hidden">
              <Link
                href="/"
                target="_blank"
                aria-label="View site"
                className="rounded-lg p-2 text-smoke hover:bg-white/5 hover:text-bone"
              >
                <ExternalLink size={18} aria-hidden="true" />
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="rounded-lg p-2 text-smoke hover:bg-white/5 hover:text-bone"
                >
                  <LogOut size={18} aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>

          <AdminNav />

          <div className="mt-auto hidden space-y-1 border-t border-white/10 pt-4 md:block">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-smoke transition-colors hover:bg-white/[0.04] hover:text-bone"
            >
              <ExternalLink size={16} aria-hidden="true" />
              View site
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-smoke transition-colors hover:bg-white/[0.04] hover:text-bone"
              >
                <LogOut size={16} aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 md:px-10 md:py-10">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
