import { fetchDiscordGuilds, guildIconUrl } from "./discord";
import { getBotGuilds } from "./botApi";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const GUILD_CACHE_MS = 60_000;
const guildCache = new Map();

export function canManageGuild(guild) {
  if (guild?.owner === true) return true;
  try {
    const permissions = BigInt(guild?.permissions ?? 0);
    return (permissions & MANAGE_GUILD) === MANAGE_GUILD || (permissions & ADMINISTRATOR) === ADMINISTRATOR;
  } catch {
    return false;
  }
}

export async function getUserGuildsCached(user) {
  if (!user?.accessToken) {
    const error = new Error("Missing Discord access token.");
    error.status = 401;
    throw error;
  }

  const key = `${user.id}:${user.accessToken.slice(-12)}`;
  const cached = guildCache.get(key);
  if (cached && Date.now() - cached.at < GUILD_CACHE_MS) {
    return cached.guilds;
  }

  const guilds = await fetchDiscordGuilds(user.accessToken);
  const list = Array.isArray(guilds) ? guilds : [];
  guildCache.set(key, { guilds: list, at: Date.now() });
  return list;
}

export function normalizeUserGuild(guild) {
  const id = String(guild?.id ?? "");
  return {
    id,
    name: guild?.name || "Server",
    iconUrl: guildIconUrl({ ...guild, id }),
    owner: guild?.owner === true,
    canManage: canManageGuild(guild),
    memberCount: guild?.approximate_member_count ?? guild?.member_count ?? null,
  };
}

export function normalizeBotGuild(guild) {
  const id = String(guild?.id ?? guild?.guild_id ?? guild?.guildId ?? "");
  return {
    id,
    name: guild?.name ?? guild?.guild_name ?? guild?.guildName ?? "Server",
    iconUrl: guildIconUrl({ ...guild, id }),
  };
}

export async function getBotGuildsNormalized() {
  const raw = await getBotGuilds();
  const list = Array.isArray(raw) ? raw : raw?.guilds ?? raw?.servers ?? raw?.data ?? [];
  return list.map(normalizeBotGuild).filter((guild) => guild.id);
}

function toSeconds(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.round(number > 10000 ? number / 1000 : number);
}

function readDurationSeconds(track, info) {
  if (track?.duration_ms != null) return toSeconds(Number(track.duration_ms) / 1000);
  if (track?.duration != null) return toSeconds(track.duration);
  if (track?.length != null) return toSeconds(track.length);
  if (info?.duration_ms != null) return toSeconds(Number(info.duration_ms) / 1000);
  if (info?.duration != null) return toSeconds(info.duration);
  if (info?.length != null) return toSeconds(info.length);
  return 0;
}

function readPositionSeconds(root, track) {
  if (root?.position_ms != null) return toSeconds(Number(root.position_ms) / 1000);
  if (root?.position != null) return toSeconds(root.position);
  if (root?.progress_ms != null) return toSeconds(Number(root.progress_ms) / 1000);
  if (root?.progress != null) return toSeconds(root.progress);
  if (track?.position != null) return toSeconds(track.position);
  return 0;
}

function readRequester(track, root) {
  const raw = track?.requester ?? root?.requester ?? root?.requested_by ?? root?.requestedBy;
  if (typeof raw === "string") return raw;
  if (raw && typeof raw === "object") {
    return raw.username ?? raw.name ?? raw.global_name ?? raw.displayName ?? null;
  }
  return null;
}

export function normalizePlayerState(raw) {
  const root = raw?.player ?? raw?.state ?? raw ?? {};
  const trackRaw = root.track ?? root.current ?? root.now_playing ?? root.nowPlaying ?? root.song ?? root.current_track ?? null;
  const track = trackRaw && typeof trackRaw === "object" ? trackRaw : null;
  const info = track?.info && typeof track.info === "object" ? track.info : {};

  const queueRaw = root.queue ?? root.tracks ?? [];
  const queueLength = Array.isArray(queueRaw)
    ? queueRaw.length
    : Number(root.queue_length ?? root.queueLength ?? root.queue_size ?? root.queueSize ?? 0) || 0;

  const voiceChannel =
    root.voice_channel?.name ??
    root.voiceChannel?.name ??
    root.channel?.name ??
    root.voice_channel_name ??
    root.voiceChannelName ??
    null;

  const connectedRaw = root.connected ?? root.is_connected ?? root.voice_connected ?? root.voiceConnected;
  const connected = connectedRaw !== undefined ? Boolean(connectedRaw) : Boolean(voiceChannel || track);

  const title = track
    ? track.title ?? track.name ?? track.track ?? info.title ?? null
    : null;

  if (!title) {
    return {
      connected,
      playing: false,
      paused: false,
      track: null,
      position: 0,
      queueLength,
      voiceChannel,
    };
  }

  const author =
    track.author ??
    track.artist ??
    track.channel ??
    info.author ??
    info.artist ??
    "Unknown artist";
  const uri = track.uri ?? track.url ?? track.link ?? info.uri ?? info.url ?? null;
  const thumbnail =
    track.thumbnail ??
    track.thumbnail_url ??
    track.thumbnailUrl ??
    track.artwork ??
    track.artwork_url ??
    track.artworkUrl ??
    info.artworkUrl ??
    info.thumbnail ??
    null;
  const paused = Boolean(root.paused ?? root.is_paused ?? root.isPaused ?? false);
  const playingRaw = root.playing ?? root.is_playing ?? root.isPlaying;
  const playing = Boolean(playingRaw === undefined ? !paused : playingRaw) && !paused;

  return {
    connected,
    playing,
    paused,
    track: {
      title: String(title),
      author: String(author),
      uri: typeof uri === "string" ? uri : null,
      thumbnail: typeof thumbnail === "string" ? thumbnail : null,
      duration: readDurationSeconds(track, info),
      requester: readRequester(track, root),
    },
    position: readPositionSeconds(root, track),
    queueLength,
    voiceChannel,
  };
}
