import Navbar from "@/components/navbar";
import { Bot, Users, Trophy } from "lucide-react";
import Link from "next/link";
import {
  StructuredData,
  getWebsiteSchema,
  getGameSchema,
  getOrganizationSchema,
  getFAQSchema,
} from "@/components/structured-data";
import { SITE_URL } from "@/lib/seo";

const COLS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const ROWS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

const FAQ_ITEMS = [
  {
    q: "How do you play Othello (Reversi)?",
    a: "Players take turns placing discs on an 8×8 board. Each move must outflank one or more opponent discs in a straight horizontal, vertical, or diagonal line, flipping every trapped disc to your color. When neither player can move, the player with more discs wins.",
  },
  {
    q: "Is Overturn free to play?",
    a: "Yes — Overturn is 100% free in your browser with no downloads required. Challenge our AI immediately as a guest, or sign in to track your ELO rating, achievements, and global leaderboard rank.",
  },
  {
    q: "Can I play Othello with friends online?",
    a: "Yes! Create a private room in Friend Mode and share the 6-character room code. You get real-time moves, in-game chat, draw offers, and instant rematches.",
  },
  {
    q: "What is the difference between Othello and Reversi?",
    a: "Modern Othello is a standardized version of classic Reversi with the fixed four-disc diagonal opening in the center of the board, where Black always moves first.",
  },
];

function getStartCell(r: number, c: number): "black" | "white" | "valid" | null {
  if ((r === 3 && c === 3) || (r === 4 && c === 4)) return "white";
  if ((r === 3 && c === 4) || (r === 4 && c === 3)) return "black";
  if (
    (r === 2 && c === 3) ||
    (r === 3 && c === 2) ||
    (r === 4 && c === 5) ||
    (r === 5 && c === 4)
  ) {
    return "valid";
  }
  return null;
}

export default function HomePage() {
  return (
    <>
      <StructuredData data={getWebsiteSchema(SITE_URL)} />
      <StructuredData data={getGameSchema(SITE_URL)} />
      <StructuredData data={getOrganizationSchema(SITE_URL)} />
      <StructuredData data={getFAQSchema()} />

      <div className="min-h-[100dvh] bg-[#302e2b] text-white">
        <Navbar />

        <main>
          {/* Chess.com-style Play-First Hero: Board Left, Action Panel Right */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Crisp 8x8 Starting Board */}
              <div className="lg:col-span-7 flex justify-center">
                <div className="w-full max-w-[460px]">
                  <div
                    aria-hidden="true"
                    className="w-full aspect-square grid grid-cols-8 grid-rows-8 rounded-[4px] overflow-hidden bg-[#1b4d32] gap-[1px] p-[1px] shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
                  >
                    {ROWS.map((rowLabel, rIdx) =>
                      COLS.map((colLabel, cIdx) => {
                        const cell = getStartCell(rIdx, cIdx);
                        return (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className={`relative flex items-center justify-center ${
                              (rIdx + cIdx) % 2 === 0
                                ? "bg-[#2f7d52]"
                                : "bg-[#286d47]"
                            }`}
                          >
                            {cIdx === 0 && (
                              <span className="absolute top-[2px] left-[3px] text-[9px] sm:text-[10px] font-semibold leading-none text-white/50">
                                {rowLabel}
                              </span>
                            )}
                            {rIdx === 7 && (
                              <span className="absolute bottom-[2px] right-[3px] text-[9px] sm:text-[10px] font-semibold leading-none text-white/50">
                                {colLabel}
                              </span>
                            )}
                            {cell === "black" && (
                              <span className="w-[80%] h-[80%] rounded-full bg-gradient-to-b from-[#333333] via-[#1c1c1c] to-[#111111] shadow-[0_2px_4px_rgba(0,0,0,0.45)] border border-black/80" />
                            )}
                            {cell === "white" && (
                              <span className="w-[80%] h-[80%] rounded-full bg-gradient-to-b from-[#ffffff] via-[#f2f2f2] to-[#dcdcdc] shadow-[0_2px_4px_rgba(0,0,0,0.35)] border border-black/15" />
                            )}
                            {cell === "valid" && (
                              <span className="w-[28%] h-[28%] rounded-full bg-black/25" />
                            )}
                          </div>
                        );
                      }),
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Direct Play Actions */}
              <div className="lg:col-span-5 flex flex-col">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-center lg:text-left mb-2">
                  Play Othello Online
                </h1>
                <p className="text-sm sm:text-base text-[#b3b1ad] text-center lg:text-left mb-7">
                  Classic 8×8 Reversi strategy. Free in your browser.
                </p>

                <div className="flex flex-col gap-3.5">
                  <Link
                    href="/game/ai"
                    className="btn-tactile-primary rounded-lg px-5 py-4 flex items-center gap-4"
                  >
                    <Bot className="w-8 h-8 shrink-0" />
                    <div className="text-left">
                      <div className="text-lg font-bold leading-tight">
                        Play vs Bot
                      </div>
                      <div className="text-xs text-white/85 mt-0.5">
                        Challenge Easy, Medium, or Hard AI
                      </div>
                    </div>
                  </Link>

                  <Link
                    href="/game/ranked"
                    className="btn-tactile-secondary rounded-lg px-5 py-4 flex items-center gap-4"
                  >
                    <Trophy className="w-8 h-8 shrink-0 text-[#e5a93b]" />
                    <div className="text-left">
                      <div className="text-lg font-bold leading-tight">
                        Play Ranked
                      </div>
                      <div className="text-xs text-[#b3b1ad] mt-0.5">
                        Compete online and climb the ELO ladder
                      </div>
                    </div>
                  </Link>

                  <Link
                    href="/game/friend"
                    className="btn-tactile-secondary rounded-lg px-5 py-4 flex items-center gap-4"
                  >
                    <Users className="w-8 h-8 shrink-0 text-[#c3c2c0]" />
                    <div className="text-left">
                      <div className="text-lg font-bold leading-tight">
                        Play a Friend
                      </div>
                      <div className="text-xs text-[#b3b1ad] mt-0.5">
                        Create or join a private room with a code
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="mt-6 flex items-center justify-center lg:justify-start gap-6 text-sm text-[#b3b1ad]">
                  <Link
                    href="/how-to-play"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    How to Play
                  </Link>
                  <Link
                    href="/leaderboard"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    Leaderboard
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Clean, Plain FAQ Section (keeps SEO FAQPage schema valid) */}
          <section
            aria-labelledby="faq-heading"
            className="border-t border-white/[0.08] bg-[#262421]/60 py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
          >
            <div className="max-w-5xl mx-auto">
              <h2
                id="faq-heading"
                className="text-xl sm:text-2xl font-bold text-white mb-6"
              >
                Frequently Asked Questions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {FAQ_ITEMS.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-lg bg-[#262421] border border-white/[0.08] p-5"
                  >
                    <h3 className="font-semibold text-white mb-1.5">
                      {item.q}
                    </h3>
                    <p className="text-sm text-[#b3b1ad] leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
