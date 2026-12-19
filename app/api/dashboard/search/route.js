import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";
import { searchTracks } from "@/lib/botApi";
import { getUserGuildsCached, normalizeSearchResults } from "@/lib/dashboard";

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

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to open the dashboard." }, { status: 401 });
  }
  if (!user.accessToken) {
    return NextResponse.json(
      { error: "Sign in again to connect your Discord servers.", needsReauth: true },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const guildId = searchParams.get("guildId");
  const query = (searchParams.get("q") || "").trim();
  if (!guildId) {
    return NextResponse.json({ error: "Missing server ID." }, { status: 400 });
  }
  if (!query) {
    return NextResponse.json({ error: "Enter a song name or link." }, { status: 400 });
  }
  if (query.length > 500) {
    return NextResponse.json({ error: "That search is too long." }, { status: 400 });
  }

  try {
    const guilds = await getUserGuildsCached(user);
    const allowed = guilds.some((guild) => String(guild.id) === String(guildId));
    if (!allowed) {
      return NextResponse.json({ error: "You do not have access to this server." }, { status: 403 });
    }
    const raw = await searchTracks(guildId, query);
    return NextResponse.json({ results: normalizeSearchResults(raw) });
  } catch (err) {
    return errorResponse(err);
  }
}
