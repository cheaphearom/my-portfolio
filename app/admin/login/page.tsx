import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/auth/session";
import LogoMark from "../../components/LogoMark";
import ThemeToggle from "../../components/ThemeToggle";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await isAdmin()) {
    redirect("/admin");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blood/10 blur-3xl"
      />

      <ThemeToggle className="absolute right-4 top-4" />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="h-12" />
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-smoke">Sign in to manage your portfolio.</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-coal p-6 shadow-2xl shadow-black/50">
          <LoginForm />
        </div>

        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-smoke transition-colors hover:text-bone"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to site
        </Link>
      </div>
    </main>
  );
}
