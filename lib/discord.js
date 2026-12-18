const DEFAULT_API_BASE = "https://discord.com/api/v10";
const FALLBACK_CLIENT_ID = "1579274004676612128";

function apiBase() {
  return (process.env.DISCORD_API_BASE || DEFAULT_API_BASE).replace(/\/$/, "");
}

export function getAuthorizeUrl(redirectUri, options = {}) {
  const params = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify guilds",
    prompt: "consent",
  });
  if (options.state) params.set("state", options.state);
  return `${apiBase()}/oauth2/authorize?${params.toString()}`;
}

export async function exchangeCode(code, redirectUri) {
  const body = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID,
    client_secret: process.env.DISCORD_CLIENT_SECRET,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
  });

  const res = await fetch(`${apiBase()}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    throw new Error(`Discord token exchange failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchDiscordUser(accessToken) {
  const res = await fetch(`${apiBase()}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Failed to fetch Discord user: ${res.status}`);
  return res.json();
}

export async function fetchDiscordGuilds(accessToken) {
  const res = await fetch(`${apiBase()}/users/@me/guilds?with_counts=true`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const error = new Error(`Failed to fetch Discord guilds: ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

export function avatarUrl(user) {
  if (!user.avatar) {
    const fallbackIndex = user.discriminator && user.discriminator !== "0"
      ? Number(user.discriminator) % 5
      : Number(BigInt(user.id) >> 22n) % 6;
    return `https://cdn.discordapp.com/embed/avatars/${fallbackIndex}.png`;
  }
  if (typeof user.avatar === "string" && user.avatar.startsWith("http")) {
    return user.avatar;
  }
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`;
}

export function guildIconUrl(guild) {
  if (!guild || !guild.id) return null;
  if (typeof guild.icon_url === "string" && guild.icon_url.startsWith("http")) {
    return guild.icon_url;
  }
  if (typeof guild.iconUrl === "string" && guild.iconUrl.startsWith("http")) {
    return guild.iconUrl;
  }
  if (typeof guild.icon === "string" && guild.icon.startsWith("http")) {
    return guild.icon;
  }
  if (guild.icon) {
    const ext = String(guild.icon).startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=128`;
  }
  return null;
}

export function buildBotInviteUrl(guildId) {
  const clientId = process.env.DISCORD_CLIENT_ID || FALLBACK_CLIENT_ID;
  const params = new URLSearchParams({
    client_id: clientId,
    permissions: "281474996734976",
    integration_type: "0",
    scope: "bot applications.commands",
  });
  if (guildId) {
    params.set("guild_id", guildId);
    params.set("disable_guild_select", "true");
  }
  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}
