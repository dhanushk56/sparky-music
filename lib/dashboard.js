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
  const bots = Array.from(
    new Set(
      (Array.isArray(guild?.bots) ? guild.bots : [])
        .map((key) => String(key ?? "").trim())
        .filter(Boolean)
    )
  );
  return {
    id,
    name: guild?.name ?? guild?.guild_name ?? guild?.guildName ?? "Server",
    iconUrl: guildIconUrl({ ...guild, id }),
    bots,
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

function normalizeTrack(rawTrack) {
  if (!rawTrack || typeof rawTrack !== "object") return null;
  const info = rawTrack.info && typeof rawTrack.info === "object" ? rawTrack.info : {};
  const title = rawTrack.title ?? rawTrack.name ?? rawTrack.track ?? info.title ?? null;
  if (!title) return null;

  const author =
    rawTrack.author ??
    rawTrack.artist ??
    rawTrack.channel ??
    info.author ??
    info.artist ??
    "Unknown artist";
  const uri = rawTrack.uri ?? rawTrack.url ?? rawTrack.link ?? info.uri ?? info.url ?? null;
  const thumbnail =
    rawTrack.thumbnail ??
    rawTrack.thumbnail_url ??
    rawTrack.thumbnailUrl ??
    rawTrack.artwork ??
    rawTrack.artwork_url ??
    rawTrack.artworkUrl ??
    info.artworkUrl ??
    info.thumbnail ??
    null;

  return {
    title: String(title),
    author: String(author),
    uri: typeof uri === "string" ? uri : null,
    thumbnail: typeof thumbnail === "string" ? thumbnail : null,
    duration: readDurationSeconds(rawTrack, info),
    requester: readRequester(rawTrack, rawTrack),
  };
}

export function normalizeSearchResults(raw) {
  const list = Array.isArray(raw) ? raw : raw?.results ?? raw?.tracks ?? raw?.data ?? [];
  return list.map(normalizeTrack).filter(Boolean);
}

export function normalizePlaylistsResponse(raw) {
  const root = raw && typeof raw === "object" ? raw : {};
  const list = Array.isArray(root)
    ? root
    : Array.isArray(root.playlists)
      ? root.playlists
      : [];

  const playlists = list
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const name = String(item.name ?? "").trim();
      if (!name) return null;
      const tracks = (Array.isArray(item.tracks) ? item.tracks : [])
        .map(normalizeTrack)
        .filter(Boolean);
      const trackCountRaw = item.track_count ?? item.trackCount;
      const trackCount = Number.isFinite(Number(trackCountRaw))
        ? Number(trackCountRaw)
        : tracks.length;
      const durationRaw = item.duration;
      const duration = Number.isFinite(Number(durationRaw))
        ? Number(durationRaw)
        : tracks.reduce((sum, track) => sum + (Number(track.duration) || 0), 0);
      return { name, tracks, trackCount, duration };
    })
    .filter(Boolean);

  const limitsRaw = root.limits && typeof root.limits === "object" ? root.limits : {};
  const maxPlaylistsRaw = limitsRaw.max_playlists ?? limitsRaw.maxPlaylists;
  const maxTracksRaw = limitsRaw.max_tracks ?? limitsRaw.maxTracks;
  return {
    playlists,
    limits: {
      maxPlaylists: Number.isFinite(Number(maxPlaylistsRaw)) ? Number(maxPlaylistsRaw) : 3,
      maxTracks: Number.isFinite(Number(maxTracksRaw)) ? Number(maxTracksRaw) : 100,
    },
  };
}

export function normalizePlayerState(raw) {
  const root = raw?.player ?? raw?.state ?? raw ?? {};
  const trackRaw = root.track ?? root.current ?? root.now_playing ?? root.nowPlaying ?? root.song ?? root.current_track ?? null;
  const track = normalizeTrack(trackRaw);

  const queueRaw = Array.isArray(root.queue) ? root.queue : [];
  const queue = queueRaw.map(normalizeTrack).filter(Boolean);
  const queueLengthRaw = root.queue_length ?? root.queueLength ?? root.queue_size ?? root.queueSize;
  const queueLength = queueLengthRaw != null ? Number(queueLengthRaw) || 0 : queue.length;

  const voiceChannel =
    root.voice_channel?.name ??
    root.voiceChannel?.name ??
    root.channel?.name ??
    root.voice_channel_name ??
    root.voiceChannelName ??
    null;

  const connectedRaw = root.connected ?? root.is_connected ?? root.voice_connected ?? root.voiceConnected;
  const connected = connectedRaw !== undefined ? Boolean(connectedRaw) : Boolean(voiceChannel || track);
  const paused = Boolean(root.paused ?? root.is_paused ?? root.isPaused ?? false);
  const playingRaw = root.playing ?? root.is_playing ?? root.isPlaying;
  const playing = Boolean(playingRaw === undefined ? !paused : playingRaw) && !paused && Boolean(track);
  const volumeRaw = root.volume ?? root.volume_level ?? root.volumeLevel;
  const volume = Number.isFinite(Number(volumeRaw)) ? Number(volumeRaw) : 100;
  const botRaw = root.bot ?? root.bot_key ?? root.botKey;
  const botNameRaw = root.bot_name ?? root.botName;
  const premiumRaw = root.bot_premium ?? root.botPremium ?? root.premium;
  const botOnlineRaw = root.bot_online ?? root.botOnline;

  return {
    connected,
    playing,
    paused,
    track,
    position: track ? readPositionSeconds(root, trackRaw) : 0,
    queue,
    queueLength,
    volume,
    voiceChannel,
    bot: typeof botRaw === "string" && botRaw.trim() ? botRaw.trim() : null,
    botName: typeof botNameRaw === "string" && botNameRaw.trim() ? botNameRaw.trim() : null,
    premium: Boolean(premiumRaw),
    botOnline: botOnlineRaw === undefined ? true : Boolean(botOnlineRaw),
  };
}

export function normalizeFleetPlayersResponse(raw) {
  const root = raw && typeof raw === "object" ? raw : {};
  const list = Array.isArray(root.players) ? root.players : [];
  return list
    .map((item) => normalizePlayerState(item))
    .filter((item) => item.bot);
}
