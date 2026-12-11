import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Bot,
  Users,
  Trophy,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import {
  StructuredData,
  getWebsiteSchema,
  getGameSchema,
  getOrganizationSchema,
  getFAQSchema,
} from "@/components/structured-data";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://othello-game.online";

const MINI_BOARD: Array<Array<"black" | "white" | "valid" | null>> = [
  [null, null, null, null, null, null],
  [null, null, "valid", null, null, null],
  [null, "valid", "white", "black", null, null],
  [null, null, "black", "white", "valid", null],
  [null, null, null, "valid", null, null],
  [null, null, null, null, null, null],
];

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

export default function HomePage() {
  return (
    <>
      <StructuredData data={getWebsiteSchema(siteUrl)} />
      <StructuredData data={getGameSchema(siteUrl)} />
      <StructuredData data={getOrganizationSchema(siteUrl)} />
      <StructuredData data={getFAQSchema()} />

      <div className="min-h-[100dvh] bg-obsidian-mesh relative overflow-x-clip">
        <Navbar />

        <main>
          {/* Editorial Hero Section */}
          <section className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy Column */}
              <div className="lg:col-span-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 text-xs sm:text-sm font-medium mb-6">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span>Classic 8×8 Strategy · Free Online &amp; PWA Ready</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08] mb-5">
                  A Minute to Learn.{" "}
                  <span className="gradient-text">A Lifetime to Master.</span>
                </h1>

                <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
                  Play Othello (Reversi) on a tournament-grade jade felt board.
                  Outflank your opponent&apos;s discs against adaptive AI, host
                  private rooms with friends, or climb the global ELO ladder.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <Button
                    asChild
                    size="lg"
                    className="w-full sm:w-auto min-h-[48px] px-7 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-[0_0_28px_rgba(16,185,129,0.35)] transition-all"
                  >
                    <Link href="/game/ai">
                      Play vs AI Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto min-h-[48px] px-6 border-white/15 bg-white/[0.03] hover:bg-white/[0.07] text-foreground"
                  >
                    <Link href="/game/ranked">
                      <Trophy className="mr-2 h-4 w-4 text-amber-300" />
                      Ranked Ladder
                    </Link>
                  </Button>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-emerald-400" /> Instant Play
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-amber-300" /> Live ELO
                    Ratings
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-sky-400" />
                    <Link
                      href="/how-to-play"
                      className="hover:text-foreground underline-offset-4 hover:underline"
                    >
                      Interactive Rules Guide
                    </Link>
                  </span>
                </div>
              </div>

              {/* Right Centerpiece: Tactile Tournament Board Preview */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[340px] sm:max-w-[380px]">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-transparent to-amber-400/15 blur-2xl"
                  />
                  <div className="relative rounded-2xl p-3 bg-gradient-to-b from-[#161e2b] to-[#0a0e16] border border-amber-400/25 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
                    <div className="flex items-center justify-between px-1 pb-2.5 text-xs font-mono text-muted-foreground">
                      <span className="flex items-center gap-1.5 text-foreground">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-900 ring-1 ring-white/40" />
                        BLACK · 02
                      </span>
                      <span className="text-amber-300/90 uppercase tracking-widest text-[10px]">
                        Tournament Felt
                      </span>
                      <span className="flex items-center gap-1.5 text-foreground">
                        02 · WHITE
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-100 ring-1 ring-slate-300" />
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="grid grid-cols-6 gap-1 p-1.5 rounded-xl felt-surface border border-emerald-400/20 aspect-square"
                    >
                      {MINI_BOARD.flatMap((row, rIdx) =>
                        row.map((cell, cIdx) => (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className={`rounded-md flex items-center justify-center ${
                              (rIdx + cIdx) % 2 === 0
                                ? "bg-emerald-800/75"
                                : "bg-emerald-900/80"
                            }`}
                          >
                            {cell === "black" && (
                              <div className="w-[78%] h-[78%] rounded-full bg-[radial-gradient(circle_at_32%_28%,#475569_0%,#0f172a_45%,#020408_100%)] ring-1 ring-white/20 shadow-md" />
                            )}
                            {cell === "white" && (
                              <div className="w-[78%] h-[78%] rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffffff_0%,#e2e8f0_75%,#cbd5e1_100%)] ring-1 ring-white shadow-md" />
                            )}
                            {cell === "valid" && (
                              <div className="w-2.5 h-2.5 rounded-full bg-amber-300/80 shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
                            )}
                          </div>
                        )),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Game Mode Selection */}
          <section
            aria-labelledby="modes-heading"
            className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-400 mb-1.5">
                    Choose Your Arena
                  </p>
                  <h2
                    id="modes-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-foreground"
                  >
                    Three Ways to Play
                  </h2>
                </div>
                <Link
                  href="/leaderboard"
                  className="inline-flex items-center text-sm font-medium text-amber-300 hover:text-amber-200 transition-colors"
                >
                  View Global Leaderboard
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Play vs AI */}
                <Card className="group hover-lift bg-card/85 backdrop-blur-sm border-white/10 hover:border-emerald-400/40 overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/25 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                      <Bot className="h-6 w-6" />
                    </div>
                    <CardTitle className="font-display text-xl font-bold">
                      Play vs AI
                    </CardTitle>
                    <CardDescription className="text-muted-foreground leading-relaxed">
                      Train against Easy, Medium, and Hard minimax opponents
                      with strategic corner &amp; mobility evaluation.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      asChild
                      className="w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
                    >
                      <Link href="/game/ai">
                        Start AI Match
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Play with Friend */}
                <Card className="group hover-lift bg-card/85 backdrop-blur-sm border-white/10 hover:border-sky-400/40 overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-400 group-hover:bg-sky-400 group-hover:text-slate-950 transition-colors">
                      <Users className="h-6 w-6" />
                    </div>
                    <CardTitle className="font-display text-xl font-bold">
                      Play with a Friend
                    </CardTitle>
                    <CardDescription className="text-muted-foreground leading-relaxed">
                      Spin up an isolated private room in one click, share your
                      6-character code, chat live, and rematch instantly.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      asChild
                      variant="secondary"
                      className="w-full min-h-[44px] bg-white/10 hover:bg-white/15 text-foreground font-semibold"
                    >
                      <Link href="/game/friend">
                        Create Private Room
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Play Ranked */}
                <Card className="group hover-lift bg-card/85 backdrop-blur-sm border-white/10 hover:border-amber-400/40 overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <CardTitle className="font-display text-xl font-bold">
                      Ranked Competitive
                    </CardTitle>
                    <CardDescription className="text-muted-foreground leading-relaxed">
                      Enter live matchmaking, earn ELO points, unlock
                      achievements, and rise through the global ranks.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      asChild
                      variant="secondary"
                      className="w-full min-h-[44px] bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 border border-amber-400/30 font-semibold"
                    >
                      <Link href="/game/ranked">
                        Find Ranked Match
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* Visible FAQ Section (aligned with FAQPage JSON-LD) */}
          <section
            aria-labelledby="faq-heading"
            className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] bg-white/[0.015]"
          >
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-10">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300 mb-2">
                  Frequently Asked Questions
                </p>
                <h2
                  id="faq-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-foreground"
                >
                  Everything About Overturn &amp; Othello
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FAQ_ITEMS.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-xl border border-white/10 bg-card/70 p-5"
                  >
                    <h3 className="font-semibold text-foreground mb-2">
                      {item.q}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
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
