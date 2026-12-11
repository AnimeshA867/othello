import { NextRequest, NextResponse } from "next/server";
import { stackServerApp } from "@/lib/stack";
import { ensureUserExists } from "@/lib/ensure-user";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await stackServerApp.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get or create user in database
    const dbUser = await ensureUserExists(user);

    // Ensure gameStats exists
    if (!dbUser.gameStats) {
      return NextResponse.json(
        { error: "Failed to initialize user profile" },
        { status: 500 },
      );
    }

    // Calculate win rate
    const winRate =
      dbUser.gameStats.totalGames > 0
        ? Math.round(
            (dbUser.gameStats.wins / dbUser.gameStats.totalGames) * 100,
          )
        : 0;

    return NextResponse.json({
      username: dbUser.username,
      displayName: dbUser.displayName || dbUser.username,
      bio: dbUser.bio || "",
      country: dbUser.profile?.country || "",
      stats: {
        totalGames: dbUser.gameStats.totalGames,
        wins: dbUser.gameStats.wins,
        losses: dbUser.gameStats.losses,
        draws: dbUser.gameStats.draws,
        aiGames: dbUser.gameStats.aiGames,
        aiWins: dbUser.gameStats.aiWins,
        multiplayerGames: dbUser.gameStats.multiplayerGames,
        multiplayerWins: dbUser.gameStats.multiplayerWins,
        rankedGames: dbUser.gameStats.rankedGames,
        rankedWins: dbUser.gameStats.rankedWins,
        eloRating: dbUser.gameStats.eloRating,
        peakEloRating: dbUser.gameStats.peakEloRating,
        rank: dbUser.gameStats.rank,
        winRate,
        currentWinStreak: dbUser.gameStats.currentWinStreak,
        longestWinStreak: dbUser.gameStats.longestWinStreak,
        averageGameTime: dbUser.gameStats.averageGameTime,
        totalPiecesFlipped: dbUser.gameStats.totalPiecesFlipped,
        perfectGames: dbUser.gameStats.perfectGames,
        abandons: dbUser.gameStats.abandons,
        disconnects: dbUser.gameStats.disconnects,
      },
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await stackServerApp.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user exists before attempting update
    const dbUser = await ensureUserExists(user);

    if (!dbUser.profile) {
      return NextResponse.json(
        { error: "Failed to initialize user profile" },
        { status: 500 },
      );
    }

    const body = await request.json();
    const displayName =
      typeof body.displayName === "string"
        ? body.displayName.trim().slice(0, 50)
        : undefined;
    const bio =
      typeof body.bio === "string" ? body.bio.trim().slice(0, 300) : undefined;
    const country =
      typeof body.country === "string"
        ? body.country.trim().slice(0, 60)
        : undefined;

    // Update user
    await prisma.user.update({
      where: { stackId: user.id },
      data: {
        ...(displayName !== undefined ? { displayName } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(country !== undefined
          ? {
              profile: {
                update: {
                  country,
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
