import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Query top 100 players directly in the database
    const users = await prisma.user.findMany({
      include: {
        gameStats: true,
      },
      where: {
        gameStats: {
          totalGames: {
            gt: 0,
          },
        },
      },
      orderBy: {
        gameStats: {
          eloRating: "desc",
        },
      },
      take: 100,
    });

    const leaderboard = users
      .filter((user) => user.gameStats !== null)
      .map((user, index) => {
        const stats = user.gameStats!;
        const winRate =
          stats.totalGames > 0
            ? Math.round((stats.wins / stats.totalGames) * 100)
            : 0;

        return {
          rank: index + 1,
          username: user.username,
          displayName: user.displayName || user.username,
          eloRating: stats.eloRating,
          wins: stats.wins,
          losses: stats.losses,
          totalGames: stats.totalGames,
          winRate,
        };
      });

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("Leaderboard fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
