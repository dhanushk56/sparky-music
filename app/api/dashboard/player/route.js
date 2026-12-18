import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";
import { getPlayer, sendPlayerAction } from "@/lib/botApi";
import { getUserGuildsCached, normalizePlayerState } from "@/lib/dashboard";

const ACTIONS = new Set(["play", "pause", "resume", "skip", "stop"]);

function errorResponse(err) {
  if (err?.status === 401 && String(err.message || "").startsWith("Failed to fetch Discord guilds")) {
    return NextResponse.json(
      { error: "Discord session expired. Sign in again.", needsReauth: true },
      { status: 401 }
    );
  }

  const match = String(err?.message || err).match(/Bot API error (\d+): (.*)/);
  if (!match) return NextResponse.json({ error: String(err?.message || err) }, { status: 502 });

  let detail = match[2];
  try {
    detail = JSON.parse(match[2]).detail || match[2];
  } catch {}
  return NextResponse.json({ error: detail }, { status: Number(match[1]) || 502 });
}

async function getDashboardUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Log in to open the dashboard." }, { status: 401 }) };
  }
  if (!user.accessToken) {
    return {
      error: NextResponse.json(
        { error: "Sign in again to connect your Discord servers.", needsReauth: true },
        { status: 401 }
      ),
    };
  }
  return { user };
}

async function assertGuildAccess(user, guildId) {
  const guilds = await getUserGuildsCached(user);
  const allowed = guilds.some((guild) => String(guild.id) === String(guildId));
  if (!allowed) {
    const error = new Error("You do not have access to this server.");
    error.status = 403;
    throw error;
  }
}

export async function GET(request) {
  const auth = await getDashboardUser();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const guildId = searchParams.get("guildId");
  if (!guildId) {
    return NextResponse.json({ error: "Missing server ID." }, { status: 400 });
  }

  try {
    await assertGuildAccess(auth.user, guildId);
    const raw = await getPlayer(guildId);
    return NextResponse.json({ player: normalizePlayerState(raw) });
  } catch (err) {
    if (err?.status === 403) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return errorResponse(err);
  }
}

export async function POST(request) {
  const auth = await getDashboardUser();
  if (auth.error) return auth.error;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const guildId = body?.guildId;
  const action = body?.action;
  const query = typeof body?.query === "string" ? body.query.trim() : "";

  if (!guildId) {
    return NextResponse.json({ error: "Missing server ID." }, { status: 400 });
  }
  if (!ACTIONS.has(action)) {
    return NextResponse.json({ error: "Unknown player action." }, { status: 400 });
  }
  if (action === "play" && !query) {
    return NextResponse.json({ error: "Enter a song name or link." }, { status: 400 });
  }
  if (query.length > 500) {
    return NextResponse.json({ error: "That search is too long." }, { status: 400 });
  }

  try {
    await assertGuildAccess(auth.user, guildId);
    await sendPlayerAction(guildId, {
      action,
      query: action === "play" ? query : undefined,
      user_id: auth.user.id,
      username: auth.user.username,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err?.status === 403) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return errorResponse(err);
  }
}
