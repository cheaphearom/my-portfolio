export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs uppercase tracking-[0.16em] text-smoke sm:px-6">
        <p className="font-semibold text-bone">
          Phearom<span className="text-blood">.dev</span>
        </p>
        <p>© {new Date().getFullYear()} Phearom. All rights reserved.</p>
      </div>
    </footer>
  );
}
