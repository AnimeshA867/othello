"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const Footer = () => {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  // Keep full-screen game viewports uncluttered on mobile & PWA
  if (pathname?.startsWith("/game")) {
    return null;
  }

  return (
    <footer className="border-t border-border/70 bg-background/80 backdrop-blur-sm pb-[env(safe-area-inset-bottom,0px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-700 ring-1 ring-white/20" />
          <span>
            © {currentYear} <strong className="text-foreground">Overturn</strong>. Built by{" "}
            <a
              href="https://www.animeshacharya.com.np"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:text-emerald-400 transition-colors"
            >
              Animesh Acharya
            </a>
          </span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/how-to-play" className="hover:text-foreground transition-colors">
            How to Play
          </Link>
          <Link href="/leaderboard" className="hover:text-foreground transition-colors">
            Leaderboard
          </Link>
          <Link href="/roadmap" className="hover:text-foreground transition-colors">
            Roadmap
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
