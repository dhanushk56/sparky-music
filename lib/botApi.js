function baseUrl() {
  const url = process.env.BOT_API_URL;
  if (!url) throw new Error("BOT_API_URL environment variable is not set.");
  return url.replace(/\/$/, "");
}

async function call(path, options = {}) {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Api-Secret": process.env.BOT_API_SECRET || "",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Bot API error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function getBotStatus() {
  return call("/api/status");
}

export async function getBotGuilds() {
  return call("/api/guilds");
}

export async function getPlayer(guildId, botKey) {
  const params = new URLSearchParams();
  if (botKey) params.set("bot", String(botKey));
  const query = params.toString();
  return call(`/api/guilds/${encodeURIComponent(guildId)}/player${query ? `?${query}` : ""}`);
}

export async function searchTracks(guildId, query) {
  const params = new URLSearchParams({ q: query });
  return call(`/api/guilds/${encodeURIComponent(guildId)}/search?${params.toString()}`);
}

export async function getPlaylists(guildId, userId) {
  const params = new URLSearchParams({ user_id: String(userId) });
  return call(`/api/guilds/${encodeURIComponent(guildId)}/playlists?${params.toString()}`);
}

export async function sendPlaylistAction(guildId, payload) {
  return call(`/api/guilds/${encodeURIComponent(guildId)}/playlists`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function sendPlayerAction(guildId, payload) {
  return call(`/api/guilds/${encodeURIComponent(guildId)}/player`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getReviews() {
  return call("/api/reviews");
}

export async function createReview(user, rating, text) {
  return call("/api/reviews", {
    method: "POST",
    body: JSON.stringify({ user_id: user.id, username: user.username, avatar: user.avatar, rating, text }),
  });
}

export async function editReview(userId, reviewId, rating, text) {
  return call(`/api/reviews/${reviewId}`, {
    method: "PUT",
    body: JSON.stringify({ user_id: userId, rating, text }),
  });
}

export async function deleteReview(userId, reviewId) {
  return call(`/api/reviews/${reviewId}?user_id=${userId}`, {
    method: "DELETE",
  });
}

export async function toggleReviewLike(userId, reviewId) {
  return call(`/api/reviews/${reviewId}/like`, {
    method: "PATCH",
    body: JSON.stringify({ user_id: userId }),
  });
}

export async function replyToReview(user, reviewId, text) {
  return call(`/api/reviews/${reviewId}/reply`, {
    method: "POST",
    body: JSON.stringify({ user_id: user.id, username: user.username, avatar: user.avatar, text }),
  });
}
