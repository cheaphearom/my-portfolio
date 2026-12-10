import Link from "next/link";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main className="flex flex-1 items-center">
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <p aria-hidden="true" className="hero-word text-[clamp(7rem,30vw,16rem)]">
            404
          </p>
          <h1 className="mt-4 text-2xl font-semibold uppercase tracking-[0.06em]">
            Page not found
          </h1>
          <p className="mt-3 text-smoke">
            It works on my machine, but this page does not exist anywhere.
          </p>
          <Link
            href="/"
            className="mt-10 inline-block bg-blood px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#ff2a24]"
          >
            Back to home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
