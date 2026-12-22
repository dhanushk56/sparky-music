import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";
import { avatarUrl, buildBotInviteUrl } from "@/lib/discord";
import {
  getBotGuildsNormalized,
  getUserGuildsCached,
  normalizeUserGuild,
} from "@/lib/dashboard";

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

export async function GET() {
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

  try {
    const [userGuildsRaw, botGuilds] = await Promise.all([
      getUserGuildsCached(user),
      getBotGuildsNormalized(),
    ]);
    const botGuildById = new Map(botGuilds.map((guild) => [guild.id, guild]));
    const shared = [];
    const manageable = [];

    for (const raw of userGuildsRaw) {
      const guild = normalizeUserGuild(raw);
      if (!guild.id) continue;
      const botGuild = botGuildById.get(guild.id);
      guild.botPresent = Boolean(botGuild);
      guild.bots = botGuild?.bots || [];
      if (guild.botPresent) shared.push(guild);
      if (guild.canManage) {
        manageable.push({
          ...guild,
          inviteUrl: guild.botPresent ? null : buildBotInviteUrl(guild.id),
        });
      }
    }

    shared.sort((a, b) => Number(b.canManage) - Number(a.canManage) || a.name.localeCompare(b.name));
    manageable.sort((a, b) => Number(b.botPresent) - Number(a.botPresent) || a.name.localeCompare(b.name));

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        avatar: avatarUrl(user),
      },
      shared,
      manageable,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
