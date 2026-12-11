import { prisma } from "@/lib/prisma";

interface StackUser {
  id: string;
  primaryEmail: string | null;
  displayName: string | null;
}

function sanitizeUsername(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
}

function buildBaseUsername(stackUser: StackUser): string {
  const fromDisplayName = stackUser.displayName
    ? sanitizeUsername(stackUser.displayName)
    : "";
  if (fromDisplayName) return fromDisplayName;

  const fromEmail = stackUser.primaryEmail
    ? sanitizeUsername(stackUser.primaryEmail.split("@")[0] || "")
    : "";
  if (fromEmail) return fromEmail;

  return `user_${stackUser.id.slice(0, 8).toLowerCase()}`;
}

function buildBaseEmail(stackUser: StackUser): string {
  if (stackUser.primaryEmail && stackUser.primaryEmail.includes("@")) {
    return stackUser.primaryEmail.toLowerCase();
  }

  return `${stackUser.id.toLowerCase()}@stack.local`;
}

function getUniqueConstraintTargets(error: unknown): string[] {
  if (
    typeof error === "object" &&
    error !== null &&
    "meta" in error &&
    typeof (error as { meta?: { target?: unknown } }).meta?.target !==
      "undefined"
  ) {
    const target = (error as { meta?: { target?: unknown } }).meta?.target;
    if (Array.isArray(target)) return target.map(String);
    if (typeof target === "string") return [target];
  }
  return [];
}

/**
 * Ensures a User record exists in the database for the given Stack Auth user.
 * Creates the user with default Profile and GameStats if not found.
 * Returns the user with profile and gameStats included.
 */
export async function ensureUserExists(stackUser: StackUser) {
  const existingUser = await prisma.user.findUnique({
    where: { stackId: stackUser.id },
    include: {
      profile: true,
      gameStats: true,
    },
  });

  if (existingUser) {
    let needsRefetch = false;

    if (!existingUser.profile) {
      try {
        await prisma.userProfile.create({ data: { userId: existingUser.id } });
        needsRefetch = true;
      } catch (error) {
        // Profile might already exist but wasn't included in the first query (shouldn't happen)
        // Proceed to refetch to get the latest state
        needsRefetch = true;
      }
    }

    if (!existingUser.gameStats) {
      try {
        await prisma.gameStats.create({ data: { userId: existingUser.id } });
        needsRefetch = true;
      } catch (error) {
        // GameStats might already exist but wasn't included in the first query (shouldn't happen)
        // Proceed to refetch to get the latest state
        needsRefetch = true;
      }
    }

    if (needsRefetch) {
      return prisma.user.findUniqueOrThrow({
        where: { stackId: stackUser.id },
        include: {
          profile: true,
          gameStats: true,
        },
      });
    }

    return existingUser;
  }

  const baseUsername = buildBaseUsername(stackUser);
  const baseEmail = buildBaseEmail(stackUser);
  let useFallbackEmail = false;

  // Retry a few times in case username/email collides or a concurrent request created this user.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = attempt === 0 ? "" : `_${Math.floor(Math.random() * 10000)}`;
    const username = `${baseUsername}${suffix}`.slice(0, 28);
    const email = useFallbackEmail
      ? `${stackUser.id.toLowerCase()}_${attempt}@stack.local`
      : baseEmail;

    try {
      return await prisma.user.create({
        data: {
          stackId: stackUser.id,
          email,
          username,
          displayName: stackUser.displayName || null,
          profile: {
            create: {},
          },
          gameStats: {
            create: {},
          },
        },
        include: {
          profile: true,
          gameStats: true,
        },
      });
    } catch (error) {
      const isP2002 =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "P2002";

      if (!isP2002) {
        throw error;
      }

      // Check if a concurrent request already created this user by stackId
      const concurrentUser = await prisma.user.findUnique({
        where: { stackId: stackUser.id },
        include: { profile: true, gameStats: true },
      });
      if (concurrentUser) {
        return concurrentUser;
      }

      const targets = getUniqueConstraintTargets(error);
      if (targets.some((t) => t.toLowerCase().includes("email"))) {
        useFallbackEmail = true;
      }

      if (attempt === 4) {
        throw error;
      }
    }
  }

  throw new Error("Failed to ensure user exists after retries");
}
