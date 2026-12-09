import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, sanitizeUser, writeDb } from "@/lib/store";
import { enforceRateLimit } from "@/lib/rate-limit";

const PRO_REWARD_COST = 100;

export async function POST(req: Request) {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "rewards_redeem",
    identifier: sessionUser.id,
    limit: 5,
    windowMs: 15 * 60 * 1000,
    userId: sessionUser.id,
  });
  if (limited) return limited;

  const db = readDb();
  const user = db.users.find((u) => u.id === sessionUser.id);
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  if (user.contributorPoints < PRO_REWARD_COST) {
    return NextResponse.json(
      {
        error: `You need at least ${PRO_REWARD_COST} Contributor Points to redeem 1 Month of EngiBuddy Pro.`,
      },
      { status: 400 }
    );
  }

  user.contributorPoints -= PRO_REWARD_COST;
  const now = Date.now();
  const baseTime =
    user.subscriptionExpiresAt && new Date(user.subscriptionExpiresAt).getTime() > now
      ? new Date(user.subscriptionExpiresAt).getTime()
      : now;
  const nextExpiry = new Date(baseTime + 30 * 24 * 60 * 60 * 1000).toISOString();

  if (user.subscriptionTier !== "yearly") {
    user.subscriptionTier = "monthly";
  }
  user.subscriptionExpiresAt = nextExpiry;
  writeDb(db);

  return NextResponse.json({
    user: sanitizeUser(user),
    message: "Redeemed 100 Contributor Points for 1 Month of EngiBuddy Pro!",
  });
}
