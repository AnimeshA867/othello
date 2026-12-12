"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const Footer = () => {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  if (pathname?.startsWith("/game")) {
    return null;
  }

  return (
    <footer className="border-t border-white/[0.08] bg-[#262421] pb-[env(safe-area-inset-bottom,0px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#9b9995]">
        <div>
          © {currentYear} Overturn · Built by{" "}
          <a
            href="https://www.animeshacharya.com.np"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:underline"
          >
            Animesh Acharya
          </a>
        </div>

        <nav aria-label="Footer navigation" className="flex items-center gap-5">
          <Link href="/how-to-play" className="hover:text-white transition-colors">
            How to Play
          </Link>
          <Link href="/leaderboard" className="hover:text-white transition-colors">
            Leaderboard
          </Link>
          <Link href="/roadmap" className="hover:text-white transition-colors">
            Roadmap
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
