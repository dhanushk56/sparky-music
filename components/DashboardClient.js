"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function formatTotalDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes} min`;
  return `${seconds}s`;
}

function pickPlayerBot(players, preferred, current) {
  const valid = (key) => Boolean(key) && players.some((item) => item.bot === key);
  if (valid(preferred)) return preferred;
  if (valid(current)) return current;
  const active = players.find((item) => item.connected && (item.playing || item.paused || item.track));
  return active?.bot || players[0]?.bot || "";
}

function GuildIcon({ guild, className = "h-9 w-9 text-sm" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [guild?.iconUrl]);

  if (guild?.iconUrl && !failed) {
    return (
      <img
        src={guild.iconUrl}
        alt=""
        className={`${className} shrink-0 rounded-full border border-white/10 object-cover`}
        onError={() => setFailed(true)}
      />
    );
  }

  const letter = (guild?.name || "?").trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-primary to-gold-secondary font-orbitron font-bold text-[#1c1726]`}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}

function TrackArt({ src, className = "h-11 w-11 rounded-lg", iconClass = "text-sm" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        className={`${className} shrink-0 border border-white/10 object-cover`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center border border-white/10 bg-gradient-to-br from-[#2a2238] to-[#14111c] text-gold-primary/55`}
      aria-hidden="true"
    >
      <i className={`fas fa-music ${iconClass}`}></i>
    </div>
  );
}

function LoginGate({ notice }) {
  return (
    <main className="mx-auto max-w-[760px] px-4 pb-16 pt-32 sm:px-6">
      <section className="glass-card relative overflow-hidden rounded-[1.75rem] p-7 text-center sm:p-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(183,168,214,0.12),transparent_58%)]"></div>
        <div className="relative">
          <div className="logo-emblem mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full font-orbitron text-2xl font-bold">
            S
          </div>
          <div className="badge mb-4">
            <i className="fas fa-headphones" aria-hidden="true"></i>
            Sparky Web Player
          </div>
          <h1 className="mb-4 text-3xl font-orbitron font-bold text-[#f0ecf5] sm:text-4xl">
            Control Sparky from your browser.
          </h1>
          <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-[#aaa4b8] sm:text-lg">
            Sign in with Discord to see servers you share with Sparky and play music live from the bot.
          </p>
          {notice && (
            <div className="mx-auto mb-6 max-w-md rounded-xl border border-gold-primary/20 bg-gold-primary/[0.08] px-4 py-3 text-sm text-[#d5caea]">
              {notice}
            </div>
          )}
          <a
            href="/api/auth/login?next=/dashboard"
            className="btn btn-primary inline-flex items-center justify-center gap-2"
          >
            <i className="fab fa-discord text-lg" aria-hidden="true"></i>
            Continue with Discord
          </a>
          <p className="mt-6 text-xs text-[#8a8499]">
            You need Manage Server permission to invite Sparky to a new server.
          </p>
        </div>
      </section>
    </main>
  );
}

function InviteList({ guilds }) {
  return (
    <div className="flex flex-col gap-2">
      {guilds.map((guild) => (
        <div
          key={guild.id}
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
        >
          <GuildIcon guild={guild} className="h-9 w-9 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#ece8f2]">{guild.name}</p>
            <p className="text-xs text-[#8a8499]">Manage Server</p>
          </div>
          <a
            href={guild.inviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gold-primary/25 bg-gold-primary/10 px-3 py-1.5 text-xs font-semibold text-gold-primary transition-colors hover:bg-gold-primary/20"
          >
            <i className="fas fa-user-plus" aria-hidden="true"></i>
            Invite
          </a>
        </div>
      ))}
    </div>
  );
}

function PlayerCards({ players, selectedBot, activeBot, page, onPageChange, onSelect }) {
  const totalPages = Math.max(1, Math.ceil(players.length / 5));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const visiblePlayers = players.slice((currentPage - 1) * 5, currentPage * 5);
  const selectedKey = selectedBot || activeBot || "main";

  useEffect(() => {
    if (page !== currentPage) onPageChange(currentPage);
  }, [page, currentPage, onPageChange]);

  return (
    <section id="players" className="glass-card scroll-mt-24 rounded-[1.75rem] p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="font-orbitron text-lg font-bold text-[#f0ecf5]">Players</h2>
          <span className="rounded-full border border-gold-primary/20 bg-gold-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-primary">
            {players.length} {players.length === 1 ? "bot" : "bots"}
          </span>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              aria-label="Previous player page"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-xs text-[#a9a3b7] transition-colors hover:bg-white/[0.08] hover:text-[#ece8f2] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <i className="fas fa-chevron-left" aria-hidden="true"></i>
            </button>
            <span className="min-w-[72px] text-center text-xs font-semibold text-[#a9a3b7]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              aria-label="Next player page"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-xs text-[#a9a3b7] transition-colors hover:bg-white/[0.08] hover:text-[#ece8f2] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>
        )}
      </div>

      {visiblePlayers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center text-xs text-[#8a8499]">
          No player cards yet. Connect a bot to this server, then refresh.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {visiblePlayers.map((item) => {
            const itemBot = item.bot || "main";
            const selected = itemBot === selectedKey;
            const itemPaused = Boolean(item.paused);
            const itemLive = Boolean(item.connected && (item.playing || itemPaused));
            return (
              <button
                key={itemBot}
                type="button"
                onClick={() => onSelect(item)}
                aria-pressed={selected}
                aria-label={`Select ${item.botName || itemBot} player`}
                className={`flex min-w-0 flex-col rounded-2xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-gold-primary/35 bg-gold-primary/[0.08]"
                    : "border-white/5 bg-white/[0.02] hover:border-gold-primary/20 hover:bg-white/[0.045]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-primary/20 bg-gold-primary/10 text-xs text-gold-primary">
                    <i className={`fas ${item.premium ? "fa-crown" : "fa-robot"}`} aria-hidden="true"></i>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      itemLive
                        ? "border-[#8fc7a3]/25 bg-[#8fc7a3]/10 text-[#c8e6d2]"
                        : "border-white/10 bg-white/[0.03] text-[#8a8499]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        itemLive ? "bg-[#8fc7a3]" : "bg-[#6f6980]"
                      }`}
                    ></span>
                    {itemLive ? (itemPaused ? "Paused" : "Live") : item.connected ? "Idle" : "Offline"}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm font-semibold text-[#f0ecf5]">
                  {item.botName || (itemBot === "main" ? "Sparky" : itemBot)}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      item.premium
                        ? "border-gold-primary/20 bg-gold-primary/10 text-gold-primary"
                        : "border-white/10 bg-white/[0.03] text-[#a9a3b7]"
                    }`}
                  >
                    {item.premium ? "Premium" : "Main"}
                  </span>
                  {selected && (
                    <span className="rounded-full border border-gold-primary/25 bg-gold-primary/15 px-2 py-0.5 text-[10px] font-semibold text-gold-primary">
                      Selected
                    </span>
                  )}
                </div>
                <div className="mt-3 min-h-[34px]">
                  {item.track ? (
                    <>
                      <p className="truncate text-xs font-semibold text-[#ece8f2]">
                        {item.track.title}
                      </p>
                      <p className="truncate text-[11px] text-[#8a8499]">
                        {item.track.author}
                      </p>
                    </>
                  ) : (
                    <p className="truncate text-xs text-[#8a8499]">
                      {item.connected ? "Connected, nothing playing" : "Not in voice"}
                    </p>
                  )}
                </div>
                <p className="mt-2 truncate text-[10px] text-[#777185]">
                  {item.botOnline === false
                    ? "Bot offline"
                    : item.voiceChannel
                      ? `Voice: ${item.voiceChannel}`
                      : item.queueLength > 0
                        ? `${item.queueLength} queued`
                        : "Ready"}
                </p>
              </button>
            );
          })}
        </div>
      )}
      <p className="mt-3 text-xs leading-relaxed text-[#8a8499]">
        Up to 5 player cards per page. Select a bot to play songs and use the controls on that bot.
      </p>
    </section>
  );
}

export default function DashboardClient() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [loginNotice, setLoginNotice] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [player, setPlayer] = useState(null);
  const [position, setPosition] = useState(0);
  const [playerLoading, setPlayerLoading] = useState(false);
  const [playerError, setPlayerError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);
  const [playlists, setPlaylists] = useState([]);
  const [playlistLimits, setPlaylistLimits] = useState({ maxPlaylists: 3, maxTracks: 100 });
  const [playlistsLoading, setPlaylistsLoading] = useState(false);
  const [playlistsError, setPlaylistsError] = useState("");
  const [playlistNotice, setPlaylistNotice] = useState("");
  const [playlistAction, setPlaylistAction] = useState(null);
  const [playlistsTick, setPlaylistsTick] = useState(0);
  const [expandedPlaylist, setExpandedPlaylist] = useState(null);
  const [playlistFormOpen, setPlaylistFormOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistUrl, setNewPlaylistUrl] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeSection, setActiveSection] = useState("search");
  const [players, setPlayers] = useState([]);
  const [selectedBot, setSelectedBot] = useState("");
  const [playerPage, setPlayerPage] = useState(1);
  const [playLoading, setPlayLoading] = useState(null);
  const [mounted, setMounted] = useState(false);
  const selectorRef = useRef(null);
  const searchBoxRef = useRef(null);
  const suggestionCacheRef = useRef(new Map());
  const suppressSuggestionsRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadGuilds = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    setNeedsLogin(false);
    setLoginNotice("");
    try {
      const res = await fetch("/api/dashboard/guilds", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setNeedsLogin(true);
        setLoginNotice(json.error || "");
        setData(null);
        return;
      }
      if (!res.ok) {
        setLoadError(json.error || "Could not load your servers.");
        setData(null);
        return;
      }
      const next = {
        user: json.user,
        shared: Array.isArray(json.shared) ? json.shared : [],
        manageable: Array.isArray(json.manageable) ? json.manageable : [],
      };
      setData(next);
      setSelectedId((current) => {
        if (current && next.shared.some((guild) => guild.id === current)) return current;
        return next.shared[0]?.id || "";
      });
    } catch {
      setLoadError("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuilds();
  }, [loadGuilds]);

  useEffect(() => {
    if (!pickerOpen) return;
    const handlePointerDown = (event) => {
      if (!selectorRef.current?.contains(event.target)) setPickerOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [pickerOpen]);

  useEffect(() => {
    setSearchResults([]);
    setSearchError("");
    setSearchQuery("");
    setSuggestions([]);
    setSuggestionsOpen(false);
    setSuggestionsLoading(false);
    setSuggestionIndex(-1);
    setPlaylists([]);
    setPlaylistsError("");
    setPlaylistNotice("");
    setExpandedPlaylist(null);
    setPlaylistFormOpen(false);
    setNewPlaylistName("");
    setNewPlaylistUrl("");
    setDeleteTarget(null);
    setPlayers([]);
    setSelectedBot("");
    setPlayerPage(1);
    suggestionCacheRef.current = new Map();
    suppressSuggestionsRef.current = false;
  }, [selectedId]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!searchBoxRef.current?.contains(event.target)) {
        setSuggestionsOpen(false);
        setSuggestionIndex(-1);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    if (!selectedId || !data) {
      setPlayer(null);
      setPosition(0);
      setPlayerError("");
      setPlayerLoading(false);
      return;
    }

    let cancelled = false;
    const loadPlayer = async (showLoading) => {
      if (showLoading) setPlayerLoading(true);
      try {
        const params = new URLSearchParams({ guildId: selectedId });
        const guildBots = (data?.shared || []).find((guild) => guild.id === selectedId)?.bots;
        const allowedBot =
          selectedBot && (!Array.isArray(guildBots) || guildBots.length === 0 || guildBots.includes(selectedBot))
            ? selectedBot
            : "";
        if (allowedBot) params.set("bot", allowedBot);
        const res = await fetch(`/api/dashboard/player?${params.toString()}`, { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && json.player) {
          setPlayer(json.player);
          setPosition(Math.max(0, Number(json.player.position) || 0));
          if (Array.isArray(json.players) && json.players.length > 0) {
            setPlayers(json.players);
            setSelectedBot((current) => pickPlayerBot(json.players, json.player?.bot, current));
          } else if (json.player.bot) {
            setPlayers((current) => (current.length > 0 ? current : [json.player]));
          }
          setPlayerError("");
        } else if (res.status === 401) {
          setNeedsLogin(true);
          setLoginNotice(json.error || "");
          setData(null);
        } else {
          setPlayerError(json.error || "Could not load the player.");
        }
      } catch {
        if (!cancelled) setPlayerError("Could not reach the bot.");
      } finally {
        if (!cancelled && showLoading) setPlayerLoading(false);
      }
    };

    loadPlayer(true);
    const timer = setInterval(() => loadPlayer(false), 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [selectedId, selectedBot, refreshTick, data]);

  useEffect(() => {
    if (!selectedId || !data) {
      setPlaylists([]);
      setPlaylistsLoading(false);
      setPlaylistsError("");
      return;
    }

    let cancelled = false;
    const loadPlaylists = async () => {
      setPlaylistsLoading(true);
      setPlaylistsError("");
      try {
        const params = new URLSearchParams({ guildId: selectedId });
        const res = await fetch(`/api/dashboard/playlists?${params.toString()}`, { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401) {
          setNeedsLogin(true);
          setLoginNotice(json.error || "");
          setData(null);
          return;
        }
        if (!res.ok) {
          setPlaylistsError(json.error || "Could not load your playlists.");
          return;
        }
        if (Array.isArray(json.playlists)) setPlaylists(json.playlists);
        if (json.limits) {
          setPlaylistLimits({
            maxPlaylists: Number(json.limits.maxPlaylists) || 3,
            maxTracks: Number(json.limits.maxTracks) || 100,
          });
        }
      } catch {
        if (!cancelled) setPlaylistsError("Could not load your playlists.");
      } finally {
        if (!cancelled) setPlaylistsLoading(false);
      }
    };

    loadPlaylists();
    return () => {
      cancelled = true;
    };
  }, [selectedId, data, playlistsTick]);

  useEffect(() => {
    const value = searchQuery.trim();
    const isLink = /^https?:\/\//i.test(value);
    if (!selectedId || !data || value.length < 3 || isLink) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      setSuggestionsOpen(false);
      setSuggestionIndex(-1);
      return;
    }

    const cacheKey = `${selectedId}:${value.toLowerCase()}`;
    const cached = suggestionCacheRef.current.get(cacheKey);
    if (cached) {
      setSuggestions(cached);
      setSuggestionsLoading(false);
      setSuggestionsOpen(cached.length > 0);
      setSuggestionIndex(-1);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setSuggestions([]);
    setSuggestionsLoading(false);
    setSuggestionsOpen(false);
    setSuggestionIndex(-1);

    const timer = setTimeout(async () => {
      if (cancelled || suppressSuggestionsRef.current) return;
      setSuggestionsLoading(true);
      setSuggestionsOpen(true);
      try {
        const params = new URLSearchParams({ guildId: selectedId, q: value });
        const res = await fetch(`/api/dashboard/search?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const json = await res.json().catch(() => ({}));
        if (cancelled || suppressSuggestionsRef.current) return;
        if (res.status === 401) {
          setNeedsLogin(true);
          setLoginNotice(json.error || "");
          setData(null);
          return;
        }
        if (!res.ok) {
          setSuggestions([]);
          setSuggestionsOpen(false);
          return;
        }
        const results = (Array.isArray(json.results) ? json.results : []).slice(0, 8);
        suggestionCacheRef.current.set(cacheKey, results);
        if (suggestionCacheRef.current.size > 30) {
          const oldestKey = suggestionCacheRef.current.keys().next().value;
          suggestionCacheRef.current.delete(oldestKey);
        }
        setSuggestions(results);
        setSuggestionsOpen(results.length > 0);
        setSuggestionIndex(-1);
      } catch (error) {
        if (!cancelled && error?.name !== "AbortError") {
          setSuggestions([]);
          setSuggestionsOpen(false);
        }
      } finally {
        if (!cancelled) setSuggestionsLoading(false);
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedId, data]);

  useEffect(() => {
    if (!playlistNotice) return;
    const timer = setTimeout(() => setPlaylistNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [playlistNotice]);

  const shared = data?.shared || [];
  const manageable = data?.manageable || [];
  const selectedGuild = useMemo(
    () => shared.find((guild) => guild.id === selectedId) || null,
    [shared, selectedId]
  );
  const inviteable = useMemo(
    () => manageable.filter((guild) => !guild.botPresent && !shared.some((s) => s.id === guild.id)),
    [manageable, shared]
  );

  const track = player?.track || null;
  const queue = Array.isArray(player?.queue) ? player.queue : [];
  const queueLength = Number.isFinite(Number(player?.queueLength))
    ? Number(player.queueLength)
    : queue.length;
  const duration = Number(track?.duration) || 0;
  const progress = duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

  useEffect(() => {
    if (!track || !player?.playing || player?.paused) return;
    const timer = setInterval(() => {
      setPosition((prev) => (duration > 0 ? Math.min(prev + 1, duration) : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [player, track, duration]);

  const handleUnauthorized = (json) => {
    setNeedsLogin(true);
    setLoginNotice(json.error || "");
    setData(null);
  };

  const applyFleetResponse = (json) => {
    if (!json || typeof json !== "object") return;
    const fleet = Array.isArray(json.players) ? json.players : [];
    if (fleet.length > 0) {
      setPlayers(fleet);
      setSelectedBot((current) => pickPlayerBot(fleet, json.player?.bot, current));
    } else if (json.player?.bot) {
      setSelectedBot(json.player.bot);
    }
    if (json.player) {
      setPlayer(json.player);
      setPosition(Math.max(0, Number(json.player.position) || 0));
      setPlayerError("");
    }
  };

  const runAction = async (action) => {
    if (!selectedId || actionLoading) return;
    setActionLoading(action);
    setPlayerError("");
    try {
      const res = await fetch("/api/dashboard/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId: selectedId, action, bot: selectedBot || undefined }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleUnauthorized(json);
        return;
      }
      if (!res.ok) {
        setPlayerError(json.error || "The bot did not accept that action.");
        return;
      }
      applyFleetResponse(json);
      if (!json.player) setRefreshTick((value) => value + 1);
    } catch {
      setPlayerError("Could not reach the bot.");
    } finally {
      setActionLoading(null);
    }
  };

  const playQuery = async (query, targetKey, meta = {}) => {
    const value = (query || "").trim();
    if (!value || !selectedId || playLoading) return;
    setPlayLoading(targetKey);
    setSearchError("");
    try {
      const res = await fetch("/api/dashboard/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guildId: selectedId,
          action: "play",
          query: value,
          bot: selectedBot || undefined,
          title: meta.title || undefined,
          author: meta.author || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleUnauthorized(json);
        return;
      }
      if (!res.ok) {
        setSearchError(json.error || "Could not start that song.");
        setSuggestionsOpen(false);
        return;
      }
      applyFleetResponse(json);
      suppressSuggestionsRef.current = false;
      setSearchQuery("");
      setSearchResults([]);
      setSuggestions([]);
      setSuggestionsOpen(false);
      setSuggestionIndex(-1);
      setSearchError("");
      setRefreshTick((value) => value + 1);
    } catch {
      setSearchError("Could not reach the bot. Try again.");
      setSuggestionsOpen(false);
    } finally {
      setPlayLoading(null);
    }
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setSuggestionsOpen(true);
      setSuggestionIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setSuggestionsOpen(true);
      setSuggestionIndex((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Escape") {
      setSuggestionsOpen(false);
      setSuggestionIndex(-1);
    } else if (
      event.key === "Enter" &&
      suggestionsOpen &&
      suggestionIndex >= 0 &&
      suggestions[suggestionIndex] &&
      !playLoading
    ) {
      event.preventDefault();
      const result = suggestions[suggestionIndex];
      playTrackResult(result, `suggestion-${suggestionIndex}`);
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    const value = searchQuery.trim();
    if (!value || !selectedId || searchLoading || playLoading) return;
    suppressSuggestionsRef.current = true;
    setSuggestions([]);
    setSuggestionsLoading(false);
    setSuggestionsOpen(false);
    setSuggestionIndex(-1);
    if (/^https?:\/\//i.test(value)) {
      await playQuery(value, "link");
      return;
    }
    setSearchLoading(true);
    setSearchError("");
    setSearchResults([]);
    try {
      const params = new URLSearchParams({ guildId: selectedId, q: value });
      const res = await fetch(`/api/dashboard/search?${params.toString()}`, { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleUnauthorized(json);
        return;
      }
      if (!res.ok) {
        setSearchError(json.error || "Search failed.");
        return;
      }
      const results = Array.isArray(json.results) ? json.results : [];
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError("No results found. Try another song name.");
      }
    } catch {
      setSearchError("Could not reach the bot. Try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const playTrackResult = (result, targetKey) => {
    const fallback = `${result.title}${result.author && result.author !== "Unknown artist" ? ` ${result.author}` : ""}`.trim();
    playQuery(result.uri || fallback, targetKey, { title: result.title, author: result.author });
  };

  const applyPlaylistsPayload = (json) => {
    if (Array.isArray(json?.playlists)) setPlaylists(json.playlists);
    if (json?.limits) {
      setPlaylistLimits({
        maxPlaylists: Number(json.limits.maxPlaylists) || 3,
        maxTracks: Number(json.limits.maxTracks) || 100,
      });
    }
  };

  const runPlaylistAction = async (action, payload, targetKey, successMessage = "") => {
    if (!selectedId || playlistAction) return null;
    setPlaylistAction(targetKey);
    setPlaylistsError("");
    setPlaylistNotice("");
    try {
      const res = await fetch("/api/dashboard/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId: selectedId, action, bot: selectedBot || undefined, ...payload }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleUnauthorized(json);
        return null;
      }
      if (!res.ok) {
        setPlaylistsError(json.error || "Could not update your playlists.");
        return null;
      }
      applyPlaylistsPayload(json);
      applyFleetResponse(json);
      if (action === "play" && !json.player) setRefreshTick((value) => value + 1);
      if (successMessage) setPlaylistNotice(successMessage);
      return json;
    } catch {
      setPlaylistsError("Could not reach the bot. Try again.");
      return null;
    } finally {
      setPlaylistAction(null);
    }
  };

  const handleCreatePlaylist = async (event) => {
    event.preventDefault();
    const name = newPlaylistName.trim();
    const url = newPlaylistUrl.trim();
    if (!name || playlistAction) return;
    if (playlists.length >= playlistLimits.maxPlaylists) {
      setPlaylistsError(`You can keep up to ${playlistLimits.maxPlaylists} playlists. Delete one first.`);
      return;
    }
    const action = url ? "import" : "create";
    const result = await runPlaylistAction(action, { name, url: url || undefined }, `${action}:${name}`);
    if (!result) return;
    const created = (Array.isArray(result.playlists) ? result.playlists : []).find(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    );
    setPlaylistFormOpen(false);
    setNewPlaylistName("");
    setNewPlaylistUrl("");
    if (action === "import") {
      setPlaylistNotice(
        created
          ? `Imported "${created.name}" with ${created.trackCount} ${created.trackCount === 1 ? "song" : "songs"}.`
          : `Imported "${name}".`
      );
      if (created) setExpandedPlaylist(created.name);
    } else {
      setPlaylistNotice(`Created playlist "${name}".`);
      setExpandedPlaylist(created?.name || name);
    }
  };

  const handlePlayPlaylist = async (playlist) => {
    if (playlistAction) return;
    if (playlist.trackCount === 0) {
      setPlaylistsError(`"${playlist.name}" is empty. Add the current song or import songs first.`);
      return;
    }
    await runPlaylistAction("play", { name: playlist.name }, `play:${playlist.name}`, `Playing "${playlist.name}".`);
  };

  const handleDeletePlaylist = async (name) => {
    const result = await runPlaylistAction("delete", { name }, `delete:${name}`, `Deleted playlist "${name}".`);
    if (!result) return;
    setDeleteTarget(null);
    setExpandedPlaylist((current) => (current === name ? null : current));
  };

  const handleAddCurrentTrack = async (playlist) => {
    await runPlaylistAction(
      "add_current",
      { name: playlist.name },
      `add:${playlist.name}`,
      `Added the current song to "${playlist.name}".`
    );
  };

  const handleRemovePlaylistTrack = async (playlist, position) => {
    await runPlaylistAction(
      "remove_track",
      { name: playlist.name, position },
      `remove:${playlist.name}:${position}`,
      `Removed the song from "${playlist.name}".`
    );
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-[1400px] px-4 pb-44 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
          <div className="glass-card h-[320px] animate-pulse rounded-[1.5rem]"></div>
          <div className="space-y-4">
            <div className="glass-card h-[150px] animate-pulse rounded-[1.5rem]"></div>
            <div className="glass-card h-[420px] animate-pulse rounded-[1.75rem]"></div>
          </div>
        </div>
      </main>
    );
  }

  if (needsLogin) return <LoginGate notice={loginNotice} />;

  if (loadError) {
    return (
      <main className="mx-auto max-w-[760px] px-4 pb-16 pt-32 sm:px-6">
        <section className="glass-card rounded-[1.75rem] p-8 text-center sm:p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10">
            <i className="fas fa-triangle-exclamation text-xl text-red-300" aria-hidden="true"></i>
          </div>
          <h1 className="mb-3 text-2xl font-orbitron font-bold text-[#f0ecf5]">
            Could not load your servers
          </h1>
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#aaa4b8]">{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={loadGuilds}>
            Try Again
          </button>
        </section>
      </main>
    );
  }

  if (!data) return null;

  const isPaused = Boolean(player?.paused);
  const canPauseResume = Boolean(track) && Boolean(player?.connected || player?.playing || isPaused);
  const canSkip = Boolean(track) && Boolean(player?.playing || isPaused);
  const newPlaylistMode = newPlaylistUrl.trim() ? "import" : "create";
  const creatingPlaylist =
    Boolean(playlistAction) && playlistAction === `${newPlaylistMode}:${newPlaylistName.trim()}`;
  const playlistAtLimit = playlists.length >= playlistLimits.maxPlaylists;
  const fleetPlayers = players.length > 0 ? players : player ? [player] : [];

  return (
    <>
      <main className="mx-auto max-w-[1400px] px-4 pb-44 pt-24 sm:px-6 sm:pt-28 lg:px-8 sm:pb-40">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="glass-card relative z-20 rounded-[1.5rem] p-4 sm:p-5 lg:sticky lg:top-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="logo-emblem flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-orbitron text-lg font-bold">
                S
              </div>
              <div className="min-w-0">
                <p className="font-orbitron text-base font-bold leading-tight text-[#f0ecf5]">
                  Sparky Player
                </p>
                <p className="truncate text-xs text-[#8a8499]">Web music player</p>
              </div>
            </div>

            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
              Server
            </p>
            <div className="relative" ref={selectorRef}>
              <button
                type="button"
                onClick={() => setPickerOpen((value) => !value)}
                aria-expanded={pickerOpen}
                aria-haspopup="listbox"
                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.07]"
              >
                <GuildIcon guild={selectedGuild} className="h-9 w-9 text-sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#f0ecf5]">
                    {selectedGuild ? selectedGuild.name : "Choose a server"}
                  </span>
                  <span className="block truncate text-xs text-[#8a8499]">
                    {selectedGuild
                      ? selectedGuild.memberCount
                        ? `${selectedGuild.memberCount.toLocaleString()} members`
                        : "Connected server"
                      : shared.length === 0
                        ? "No shared servers yet"
                        : "Select a shared server"}
                  </span>
                </span>
                <i
                  className={`fas fa-chevron-down text-xs text-[#8a8499] transition-transform ${
                    pickerOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                ></i>
              </button>

              {pickerOpen && (
                <div className="dropdown-panel absolute left-0 right-0 top-full z-30 mt-2 max-h-[400px] overflow-y-auto rounded-2xl border border-white/10 bg-[#17141f] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.5)]">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
                      Servers with Sparky
                    </span>
                    <span className="text-[11px] text-[#8a8499]">{shared.length}</span>
                  </div>
                  {shared.length === 0 ? (
                    <p className="px-2 py-2 text-xs leading-relaxed text-[#8a8499]">
                      No servers in common yet. Invite Sparky from a server below.
                    </p>
                  ) : (
                    shared.map((guild) => (
                      <button
                        key={guild.id}
                        type="button"
                        role="option"
                        aria-selected={guild.id === selectedId}
                        onClick={() => {
                          setSelectedId(guild.id);
                          setPickerOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors ${
                          guild.id === selectedId
                            ? "bg-gold-primary/10 text-gold-primary"
                            : "text-[#d6d2de] hover:bg-white/[0.05]"
                        }`}
                      >
                        <GuildIcon guild={guild} className="h-8 w-8 text-xs" />
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                          {guild.name}
                        </span>
                        {guild.canManage && (
                          <span
                            title="You have Manage Server permission"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-gold-primary/20 bg-gold-primary/[0.08] text-[10px] text-gold-primary"
                          >
                            <i className="fas fa-shield-halved" aria-hidden="true"></i>
                          </span>
                        )}
                        {guild.id === selectedId && (
                          <i className="fas fa-check shrink-0 text-xs" aria-hidden="true"></i>
                        )}
                      </button>
                    ))
                  )}

                  <div className="mt-2 border-t border-white/5 pt-2">
                    <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
                      Invite Sparky
                    </div>
                    {inviteable.length === 0 ? (
                      <p className="px-2 py-2 text-xs leading-relaxed text-[#8a8499]">
                        Servers where you have Manage Server permission appear here.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {inviteable.map((guild) => (
                          <div key={guild.id} className="flex items-center gap-2 rounded-xl px-2 py-2">
                            <GuildIcon guild={guild} className="h-8 w-8 text-xs" />
                            <span className="min-w-0 flex-1 truncate text-sm text-[#d6d2de]">
                              {guild.name}
                            </span>
                            <a
                              href={guild.inviteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 rounded-lg border border-gold-primary/25 bg-gold-primary/10 px-2.5 py-1 text-xs font-semibold text-gold-primary transition-colors hover:bg-gold-primary/20"
                            >
                              Invite
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <div className="flex items-center gap-2 text-xs text-[#a9a3b7]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    player?.connected ? "bg-[#8fc7a3]" : "bg-[#6f6980]"
                  }`}
                ></span>
                {player?.botName || "Sparky"} {player?.connected ? "connected to voice" : "not in voice"}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#777185]">
                {player?.voiceChannel
                  ? `Playing in ${player.voiceChannel}.`
                  : "Join a voice channel in Discord, then play a song here."}
              </p>
            </div>
          </aside>

          <section className="min-w-0">
            <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-primary">
                  Web Player
                </p>
                <h1 className="truncate text-xl font-orbitron font-bold text-[#f0ecf5] sm:text-2xl">
                  {selectedGuild ? selectedGuild.name : "Your servers"}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#a9a3b7]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      player?.connected ? "bg-[#8fc7a3]" : "bg-[#6f6980]"
                    }`}
                  ></span>
                  {player?.connected ? (isPaused ? "Paused" : "Live") : "Offline"}
                </span>
                <button
                  type="button"
                  onClick={() => setRefreshTick((value) => value + 1)}
                  aria-label="Refresh player"
                  title="Refresh"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-xs text-[#a9a3b7] transition-colors hover:bg-white/[0.08] hover:text-[#ece8f2]"
                >
                  <i
                    className={`fas fa-rotate-right ${playerLoading ? "fa-spin" : ""}`}
                    aria-hidden="true"
                  ></i>
                </button>
              </div>
            </header>

            {!selectedGuild ? (
              <section className="glass-card rounded-[1.75rem] p-6 sm:p-8">
                <div className="mx-auto max-w-xl text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-primary/20 bg-gold-primary/[0.08]">
                    <i className="fas fa-server text-xl text-gold-primary" aria-hidden="true"></i>
                  </div>
                  <h2 className="mb-2 text-2xl font-orbitron font-bold text-[#f0ecf5]">
                    No shared servers yet
                  </h2>
                  <p className="mb-6 text-sm leading-relaxed text-[#aaa4b8] sm:text-base">
                    Invite Sparky to a server where you have Manage Server permission. It will show up here as soon as the bot joins.
                  </p>
                </div>
                {inviteable.length > 0 ? (
                  <div className="mx-auto max-w-xl">
                    <InviteList guilds={inviteable} />
                  </div>
                ) : (
                  <div className="text-center">
                    <a href="/invite" className="btn btn-secondary inline-flex items-center gap-2">
                      <i className="fab fa-discord" aria-hidden="true"></i>
                      Invite Sparky
                    </a>
                  </div>
                )}
              </section>
            ) : (
              <div className="space-y-4">
                <PlayerCards
                  players={fleetPlayers}
                  selectedBot={selectedBot}
                  activeBot={player?.bot || ""}
                  page={playerPage}
                  onPageChange={setPlayerPage}
                  onSelect={(item) => {
                    setSelectedBot(item.bot || "main");
                    setPlayer(item);
                    setPosition(Math.max(0, Number(item.position) || 0));
                  }}
                />

                {playerError && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                    <span className="min-w-0">{playerError}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPlayerError("");
                        setRefreshTick((value) => value + 1);
                      }}
                      className="shrink-0 rounded-lg border border-red-300/25 px-2.5 py-1 text-xs font-semibold hover:bg-red-400/10"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div role="tablist" aria-label="Player sections" className="glass-card flex gap-1.5 rounded-2xl p-1.5">
                  {[
                    { id: "search", label: "Search", icon: "fa-magnifying-glass" },
                    { id: "queue", label: "Queue", icon: "fa-list-ul", count: queueLength },
                    { id: "playlists", label: "Playlists", icon: "fa-folder-open", count: playlists.length },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={activeSection === tab.id}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setActiveSection(tab.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors sm:gap-2 sm:px-3.5 sm:text-sm ${
                        activeSection === tab.id
                          ? "border-gold-primary/20 bg-gold-primary/10 text-gold-primary"
                          : "border-transparent text-[#a9a3b7] hover:bg-white/[0.05] hover:text-[#ece8f2]"
                      }`}
                    >
                      <i className={`fas ${tab.icon}`} aria-hidden="true"></i>
                      <span>{tab.label}</span>
                      {tab.count !== undefined && (
                        <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold sm:inline">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {activeSection === "search" && (
                <section
                  id="search"
                  role="tabpanel"
                  aria-labelledby="tab-search"
                  className="glass-card relative z-30 scroll-mt-24 rounded-[1.5rem] p-4 sm:p-5"
                >
                  <form onSubmit={handleSearch} className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative min-w-0 flex-1" ref={searchBoxRef}>
                      <i
                        className="fas fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#8a8499]"
                        aria-hidden="true"
                      ></i>
                      <input
                        type="search"
                        className="field-input w-full py-3 pl-10"
                        placeholder="Search songs, artists, or paste a link..."
                        value={searchQuery}
                        onChange={(event) => {
                          suppressSuggestionsRef.current = false;
                          setSearchQuery(event.target.value);
                          setSuggestionIndex(-1);
                          setSearchError("");
                        }}
                        onKeyDown={handleSearchKeyDown}
                        onFocus={() => {
                          const trimmed = searchQuery.trim();
                          if (trimmed.length >= 3 && !/^https?:\/\//i.test(trimmed) && suggestions.length > 0) {
                            setSuggestionsOpen(true);
                          }
                        }}
                        disabled={searchLoading || Boolean(playLoading)}
                        autoComplete="off"
                        role="combobox"
                        aria-label="Search songs or paste a link"
                        aria-autocomplete="list"
                        aria-expanded={suggestionsOpen && (suggestions.length > 0 || suggestionsLoading)}
                        aria-controls="search-suggestions"
                        aria-activedescendant={
                          suggestionsOpen && suggestionIndex >= 0
                            ? `search-suggestion-${suggestionIndex}`
                            : undefined
                        }
                      />
                      {suggestionsOpen && (suggestionsLoading || suggestions.length > 0) && (
                        <div
                          id="search-suggestions"
                          role="listbox"
                          aria-label="Song suggestions"
                          className="dropdown-panel absolute left-0 right-0 top-[calc(100%+3.5rem)] z-40 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#17141f] shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:top-full"
                        >
                          <div className="flex items-center justify-between gap-3 border-b border-white/5 px-3 py-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
                              Song suggestions
                            </span>
                            {suggestionsLoading ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] text-gold-primary">
                                <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                Searching
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#777185]">Enter for all results</span>
                            )}
                          </div>
                          {suggestionsLoading && suggestions.length === 0 ? (
                            <div className="flex items-center gap-2 px-3 py-4 text-xs text-[#8a8499]">
                              <i className="fas fa-spinner fa-spin text-gold-primary" aria-hidden="true"></i>
                              Finding matching songs...
                            </div>
                          ) : (
                            <div className="max-h-[320px] overflow-y-auto p-1.5">
                              {suggestions.map((result, index) => {
                                const key = `suggestion-${index}`;
                                const busy = playLoading === key;
                                const active = index === suggestionIndex;
                                return (
                                  <button
                                    key={`${result.uri || result.title}-${index}`}
                                    id={`search-suggestion-${index}`}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    disabled={Boolean(playLoading)}
                                    onMouseEnter={() => setSuggestionIndex(index)}
                                    onClick={() => playTrackResult(result, key)}
                                    className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                                      active ? "bg-gold-primary/10" : "hover:bg-white/[0.05]"
                                    }`}
                                  >
                                    <TrackArt
                                      src={result.thumbnail}
                                      className="h-10 w-10 rounded-lg"
                                      iconClass="text-xs"
                                    />
                                    <span className="min-w-0 flex-1">
                                      <span
                                        className={`block truncate text-sm font-semibold ${
                                          active ? "text-gold-primary" : "text-[#f0ecf5]"
                                        }`}
                                      >
                                        {result.title}
                                      </span>
                                      <span className="block truncate text-xs text-[#8a8499]">
                                        {result.author}
                                        {result.duration > 0 ? ` · ${formatTime(result.duration)}` : ""}
                                      </span>
                                    </span>
                                    <span
                                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] ${
                                        active
                                          ? "bg-gold-primary text-[#1c1726]"
                                          : "border border-white/10 bg-white/[0.04] text-[#a9a3b7]"
                                      }`}
                                    >
                                      {busy ? (
                                        <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                      ) : (
                                        <i className="fas fa-play" aria-hidden="true"></i>
                                      )}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap !py-3 disabled:cursor-not-allowed disabled:opacity-45"
                      disabled={!searchQuery.trim() || searchLoading || Boolean(playLoading)}
                    >
                      {searchLoading || Boolean(playLoading) ? (
                        <>
                          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                          {searchLoading ? "Searching..." : "Starting..."}
                        </>
                      ) : (
                        <>
                          <i className="fas fa-play" aria-hidden="true"></i>
                          Search
                        </>
                      )}
                    </button>
                  </form>
                  <p className="mt-2 text-xs leading-relaxed text-[#8a8499]">
                    Type a song name for suggestions, or paste a link. Join a voice channel in Discord first; Sparky joins you and starts playing.
                  </p>

                  {searchError && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                      <span className="min-w-0">{searchError}</span>
                      <button
                        type="button"
                        onClick={() => setSearchError("")}
                        aria-label="Dismiss search error"
                        className="shrink-0 rounded-lg border border-red-300/25 px-2.5 py-1 text-xs font-semibold hover:bg-red-400/10"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {searchResults.length > 0 && (
                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
                          Search results
                        </p>
                        <button
                          type="button"
                          onClick={() => setSearchResults([])}
                          className="text-xs font-semibold text-[#8a8499] transition-colors hover:text-[#ece8f2]"
                        >
                          Clear
                        </button>
                      </div>
                      <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
                        {searchResults.map((result, index) => {
                          const key = `result-${index}`;
                          const busy = playLoading === key;
                          return (
                            <div
                              key={key}
                              className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2.5 transition-colors hover:border-gold-primary/20 hover:bg-white/[0.045]"
                            >
                              <TrackArt
                                src={result.thumbnail}
                                className="h-12 w-12 rounded-lg"
                                iconClass="text-base"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-[#f0ecf5]">
                                  {result.title}
                                </p>
                                <p className="truncate text-xs text-[#8a8499]">
                                  {result.author}
                                  {result.duration > 0 ? ` · ${formatTime(result.duration)}` : ""}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => playTrackResult(result, key)}
                                disabled={Boolean(playLoading)}
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gold-primary px-3.5 text-xs font-bold text-[#1c1726] transition hover:bg-[#c8bae1] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                {busy ? (
                                  <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                ) : (
                                  <i className="fas fa-play" aria-hidden="true"></i>
                                )}
                                {busy ? "..." : "Play"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
                )}

                {activeSection === "queue" && (
                <section
                  id="queue"
                  role="tabpanel"
                  aria-labelledby="tab-queue"
                  className="glass-card scroll-mt-24 rounded-[1.75rem] p-4 sm:p-6"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <h2 className="font-orbitron text-lg font-bold text-[#f0ecf5]">Queue</h2>
                      <span className="rounded-full border border-gold-primary/20 bg-gold-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-primary">
                        {queueLength} {queueLength === 1 ? "track" : "tracks"}
                      </span>
                    </div>
                    <span className="hidden items-center gap-2 text-xs text-[#8a8499] sm:inline-flex">
                      <i className="fas fa-tower-broadcast text-gold-primary/70" aria-hidden="true"></i>
                      {player?.voiceChannel || "No voice channel"}
                    </span>
                  </div>

                  {queue.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-10 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-primary/20 bg-gold-primary/[0.08]">
                        <i className="fas fa-list-ul text-lg text-gold-primary" aria-hidden="true"></i>
                      </div>
                      <p className="text-sm font-semibold text-[#ece8f2]">Nothing in the queue</p>
                      <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#8a8499]">
                        Search for a song above or paste a link. The next songs will appear here.
                      </p>
                    </div>
                  ) : (
                    <ol className="space-y-1.5">
                      {queue.map((item, index) => (
                        <li
                          key={`${item.title}-${index}`}
                          className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2.5 transition-colors hover:border-gold-primary/20 hover:bg-white/[0.045]"
                        >
                          <span className="w-5 shrink-0 text-center font-mono text-[11px] text-[#777185]">
                            {index + 1}
                          </span>
                          <TrackArt
                            src={item.thumbnail}
                            className="h-11 w-11 rounded-lg"
                            iconClass="text-sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#f0ecf5]">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-[#8a8499]">
                              {item.author}
                              {item.requester ? ` · added by ${item.requester}` : ""}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-[#777185]">
                            {item.duration > 0 ? formatTime(item.duration) : "--:--"}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
                )}

                {activeSection === "playlists" && (
                <section
                  id="playlists"
                  role="tabpanel"
                  aria-labelledby="tab-playlists"
                  className="glass-card scroll-mt-24 rounded-[1.75rem] p-4 sm:p-6"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <h2 className="font-orbitron text-lg font-bold text-[#f0ecf5]">Playlists</h2>
                      <span className="rounded-full border border-gold-primary/20 bg-gold-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-primary">
                        {playlists.length}/{playlistLimits.maxPlaylists}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaylistFormOpen((value) => !value);
                        setDeleteTarget(null);
                        setPlaylistsError("");
                      }}
                      disabled={playlistsLoading}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold-primary/25 bg-gold-primary/10 px-3.5 py-2 text-xs font-semibold text-gold-primary transition-colors hover:bg-gold-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <i className={`fas ${playlistFormOpen ? "fa-xmark" : "fa-plus"}`} aria-hidden="true"></i>
                      {playlistFormOpen ? "Close" : "New playlist"}
                    </button>
                  </div>
                  <p className="mb-4 text-xs leading-relaxed text-[#8a8499]">
                    Saved to your Discord account. Keep up to {playlistLimits.maxPlaylists} playlists with {playlistLimits.maxTracks} songs each.
                  </p>

                  {playlistFormOpen && (
                    <form
                      onSubmit={handleCreatePlaylist}
                      className="mb-4 rounded-2xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-4"
                    >
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="playlist-name"
                            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]"
                          >
                            Playlist name
                          </label>
                          <input
                            id="playlist-name"
                            type="text"
                            className="field-input w-full"
                            placeholder="e.g. Late night"
                            maxLength={50}
                            value={newPlaylistName}
                            onChange={(event) => setNewPlaylistName(event.target.value)}
                            disabled={Boolean(playlistAction)}
                            autoComplete="off"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="playlist-url"
                            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]"
                          >
                            YouTube playlist link (optional)
                          </label>
                          <input
                            id="playlist-url"
                            type="url"
                            className="field-input w-full"
                            placeholder="https://www.youtube.com/playlist?list=..."
                            maxLength={500}
                            value={newPlaylistUrl}
                            onChange={(event) => setNewPlaylistUrl(event.target.value)}
                            disabled={Boolean(playlistAction)}
                            inputMode="url"
                            autoComplete="off"
                          />
                        </div>
                      </div>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[11px] leading-relaxed text-[#777185]">
                          Leave the link empty to create an empty playlist. Add songs from the now-playing track or import a YouTube playlist.
                        </p>
                        <button
                          type="submit"
                          disabled={!newPlaylistName.trim() || Boolean(playlistAction) || playlistAtLimit}
                          className="btn btn-primary inline-flex shrink-0 items-center justify-center gap-2 !px-5 !py-2 text-xs disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {creatingPlaylist ? (
                            <>
                              <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                              {newPlaylistMode === "import" ? "Importing..." : "Creating..."}
                            </>
                          ) : (
                            <>
                              <i
                                className={`fas ${newPlaylistMode === "import" ? "fa-link" : "fa-plus"}`}
                                aria-hidden="true"
                              ></i>
                              {newPlaylistMode === "import" ? "Import playlist" : "Create playlist"}
                            </>
                          )}
                        </button>
                      </div>
                      {playlistAtLimit && (
                        <p className="mt-2 text-xs text-[#d9c08f]">
                          Playlist limit reached. Delete a playlist to make a new one.
                        </p>
                      )}
                    </form>
                  )}

                  {playlistsError && (
                    <div
                      role="alert"
                      className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-red-400/25 bg-red-400/10 px-3.5 py-2.5 text-xs text-red-200"
                    >
                      <span className="min-w-0 leading-relaxed">{playlistsError}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPlaylistsError("");
                            setPlaylistsTick((value) => value + 1);
                          }}
                          className="rounded-lg border border-red-300/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-red-400/10"
                        >
                          Retry
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlaylistsError("")}
                          aria-label="Dismiss playlist error"
                          className="rounded-lg px-2 py-1 text-[11px] font-semibold hover:bg-red-400/10"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}

                  {playlistNotice && (
                    <div
                      role="status"
                      className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[#8fc7a3]/25 bg-[#8fc7a3]/10 px-3.5 py-2.5 text-xs text-[#c8e6d2]"
                    >
                      <span className="min-w-0 leading-relaxed">{playlistNotice}</span>
                      <button
                        type="button"
                        onClick={() => setPlaylistNotice("")}
                        aria-label="Dismiss playlist message"
                        className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold hover:bg-white/[0.06]"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {playlistsLoading ? (
                    <div className="space-y-2.5">
                      {[0, 1].map((item) => (
                        <div
                          key={item}
                          className="h-[68px] animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                        ></div>
                      ))}
                    </div>
                  ) : playlists.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-8 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-primary/20 bg-gold-primary/[0.08]">
                        <i className="fas fa-folder-open text-lg text-gold-primary" aria-hidden="true"></i>
                      </div>
                      <p className="text-sm font-semibold text-[#ece8f2]">No playlists yet</p>
                      <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#8a8499]">
                        Create a playlist above, or import a YouTube playlist link.
                      </p>
                      {!playlistFormOpen && (
                        <button
                          type="button"
                          onClick={() => setPlaylistFormOpen(true)}
                          className="btn btn-secondary mt-4 !px-5 !py-2 text-xs"
                        >
                          <i className="fas fa-plus" aria-hidden="true"></i>
                          New playlist
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {playlists.map((playlist) => {
                        const expanded = expandedPlaylist === playlist.name;
                        const playing = playlistAction === `play:${playlist.name}`;
                        const deleting = playlistAction === `delete:${playlist.name}`;
                        const adding = playlistAction === `add:${playlist.name}`;
                        const busy = Boolean(playlistAction);
                        return (
                          <div
                            key={playlist.name}
                            className={`overflow-hidden rounded-2xl border transition-colors ${
                              expanded
                                ? "border-gold-primary/25 bg-gold-primary/[0.04]"
                                : "border-white/5 bg-white/[0.02]"
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2.5 p-3 sm:flex-nowrap sm:gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setExpandedPlaylist(expanded ? null : playlist.name);
                                  setDeleteTarget(null);
                                }}
                                aria-expanded={expanded}
                                className="flex min-w-0 flex-1 items-center gap-3 text-left"
                              >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-primary/20 bg-gradient-to-br from-[#2a2238] to-[#14111c] text-gold-primary">
                                  <i className={`fas ${expanded ? "fa-folder-open" : "fa-folder"}`} aria-hidden="true"></i>
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-semibold text-[#f0ecf5]">
                                    {playlist.name}
                                  </span>
                                  <span className="block truncate text-xs text-[#8a8499]">
                                    {playlist.trackCount} {playlist.trackCount === 1 ? "song" : "songs"}
                                    {playlist.duration > 0 ? ` · ${formatTotalDuration(playlist.duration)}` : ""}
                                  </span>
                                </span>
                              </button>

                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handlePlayPlaylist(playlist)}
                                  disabled={busy || playlist.trackCount === 0}
                                  title={
                                    playlist.trackCount === 0
                                      ? "Add songs before playing this playlist"
                                      : `Play playlist ${playlist.name}`
                                  }
                                  aria-label={`Play playlist ${playlist.name}`}
                                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-gold-primary px-3.5 text-xs font-bold text-[#1c1726] transition hover:bg-[#c8bae1] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {playing ? (
                                    <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                  ) : (
                                    <i className="fas fa-play" aria-hidden="true"></i>
                                  )}
                                  <span className="hidden sm:inline">{playing ? "Starting" : "Play"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExpandedPlaylist(expanded ? null : playlist.name);
                                    setDeleteTarget(null);
                                  }}
                                  aria-label={expanded ? `Hide songs in ${playlist.name}` : `Show songs in ${playlist.name}`}
                                  aria-expanded={expanded}
                                  title={expanded ? "Hide songs" : "Show songs"}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-xs text-[#a9a3b7] transition-colors hover:bg-white/[0.08] hover:text-[#ece8f2]"
                                >
                                  <i
                                    className={`fas fa-chevron-down transition-transform ${expanded ? "rotate-180" : ""}`}
                                    aria-hidden="true"
                                  ></i>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteTarget(playlist.name);
                                    setPlaylistsError("");
                                  }}
                                  aria-label={`Delete playlist ${playlist.name}`}
                                  title="Delete playlist"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-xs text-[#a9a3b7] transition-colors hover:border-red-300/25 hover:bg-red-400/10 hover:text-red-200"
                                >
                                  <i className="fas fa-trash-can" aria-hidden="true"></i>
                                </button>
                              </div>
                            </div>

                            {deleteTarget === playlist.name && (
                              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-red-400/15 bg-red-400/[0.06] px-3 py-2.5 text-xs text-red-200">
                                <span className="min-w-0">
                                  Delete <span className="font-semibold text-[#ffe4e4]">{playlist.name}</span>? This cannot be undone.
                                </span>
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={busy}
                                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-[#d6d2de] hover:bg-white/[0.07] disabled:opacity-45"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePlaylist(playlist.name)}
                                    disabled={busy}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300/30 bg-red-400/15 px-3 py-1.5 text-[11px] font-semibold text-red-100 hover:bg-red-400/25 disabled:cursor-not-allowed disabled:opacity-45"
                                  >
                                    {deleting && <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>}
                                    {deleting ? "Deleting..." : "Delete"}
                                  </button>
                                </div>
                              </div>
                            )}

                            {expanded && (
                              <div className="border-t border-white/5 px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
                                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8a8499]">
                                    Songs
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleAddCurrentTrack(playlist)}
                                    disabled={
                                      !track ||
                                      busy ||
                                      playlist.trackCount >= playlistLimits.maxTracks
                                    }
                                    title={
                                      !track
                                        ? "Play a song first, then add it here"
                                        : playlist.trackCount >= playlistLimits.maxTracks
                                          ? "This playlist is full"
                                          : "Add the song now playing"
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-full border border-gold-primary/25 bg-gold-primary/10 px-3 py-1.5 text-[11px] font-semibold text-gold-primary transition-colors hover:bg-gold-primary/20 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    {adding ? (
                                      <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                    ) : (
                                      <i className="fas fa-plus" aria-hidden="true"></i>
                                    )}
                                    {adding ? "Adding..." : "Add current song"}
                                  </button>
                                </div>

                                {playlist.tracks.length === 0 ? (
                                  <p className="rounded-xl border border-dashed border-white/10 px-3 py-4 text-center text-xs leading-relaxed text-[#8a8499]">
                                    No songs yet. Play a song, then use &quot;Add current song&quot;. You can also delete this playlist and import a YouTube playlist instead.
                                  </p>
                                ) : (
                                  <ol className="max-h-[360px] space-y-1.5 overflow-y-auto pr-1">
                                    {playlist.tracks.map((item, index) => {
                                      const removeKey = `remove:${playlist.name}:${index + 1}`;
                                      const removing = playlistAction === removeKey;
                                      return (
                                        <li
                                          key={`${item.uri || item.title}-${index}`}
                                          className="flex items-center gap-2.5 rounded-xl border border-white/5 bg-[#14111c]/60 p-2"
                                        >
                                          <span className="w-5 shrink-0 text-center font-mono text-[11px] text-[#777185]">
                                            {index + 1}
                                          </span>
                                          <TrackArt
                                            src={item.thumbnail}
                                            className="h-9 w-9 rounded-lg"
                                            iconClass="text-xs"
                                          />
                                          <div className="min-w-0 flex-1">
                                            {item.uri ? (
                                              <a
                                                href={item.uri}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block truncate text-xs font-semibold text-[#f0ecf5] transition-colors hover:text-gold-primary"
                                              >
                                                {item.title}
                                              </a>
                                            ) : (
                                              <p className="truncate text-xs font-semibold text-[#f0ecf5]">
                                                {item.title}
                                              </p>
                                            )}
                                            <p className="truncate text-[11px] text-[#8a8499]">
                                              {item.author}
                                              {item.duration > 0 ? ` · ${formatTime(item.duration)}` : ""}
                                            </p>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => handleRemovePlaylistTrack(playlist, index + 1)}
                                            disabled={busy}
                                            aria-label={`Remove ${item.title} from ${playlist.name}`}
                                            title="Remove song"
                                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[11px] text-[#a9a3b7] transition-colors hover:border-red-300/25 hover:bg-red-400/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40"
                                          >
                                            {removing ? (
                                              <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                            ) : (
                                              <i className="fas fa-xmark" aria-hidden="true"></i>
                                            )}
                                          </button>
                                        </li>
                                      );
                                    })}
                                  </ol>
                                )}
                                {playlist.trackCount >= playlistLimits.maxTracks && (
                                  <p className="mt-2 text-[11px] text-[#d9c08f]">
                                    This playlist is full ({playlistLimits.maxTracks} songs).
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {selectedGuild && mounted && createPortal(
        <div className="fixed inset-x-0 bottom-0 z-[75] border-t border-white/10 bg-[#14111c]/92 shadow-[0_-16px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-primary/40 to-transparent"></div>
          <div className="mx-auto max-w-[1400px] px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-2.5 sm:gap-3 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)_auto]">
              <div className="flex min-w-0 items-center gap-3">
                <TrackArt
                  src={track?.thumbnail}
                  className="h-12 w-12 rounded-xl sm:h-14 sm:w-14"
                  iconClass="text-lg sm:text-xl"
                />
                <div className="min-w-0">
                  {track?.uri ? (
                    <a
                      href={track.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-sm font-semibold text-[#f0ecf5] transition-colors hover:text-gold-primary"
                    >
                      {track.title}
                    </a>
                  ) : (
                    <p className="truncate text-sm font-semibold text-[#f0ecf5]">
                      {track ? track.title : "Nothing playing"}
                    </p>
                  )}
                  <p className="truncate text-xs text-[#a9a3b7]">
                    {track ? track.author : "Search for a song to begin"}
                  </p>
                  <p className="truncate text-[11px] text-[#777185]">
                    {player?.botName || (player?.bot === "main" ? "Sparky" : player?.bot) || "Sparky"}
                    {player?.premium ? " · Premium bot" : ""}
                    {track?.requester ? ` · Requested by ${track.requester}` : ""}
                  </p>
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => runAction(isPaused ? "resume" : "pause")}
                    disabled={!canPauseResume || Boolean(actionLoading)}
                    aria-label={isPaused ? "Resume" : "Pause"}
                    title={isPaused ? "Resume" : "Pause"}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gold-primary text-[#1c1726] shadow-[0_8px_22px_rgba(140,122,180,0.3)] transition hover:bg-[#c8bae1] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {actionLoading === "pause" || actionLoading === "resume" ? (
                      <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                    ) : (
                      <i className={`fas ${isPaused ? "fa-play" : "fa-pause"}`} aria-hidden="true"></i>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction("skip")}
                    disabled={!canSkip || Boolean(actionLoading)}
                    aria-label="Skip"
                    title="Skip"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-[#ece8f2] transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {actionLoading === "skip" ? (
                      <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                    ) : (
                      <i className="fas fa-forward-step" aria-hidden="true"></i>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction("stop")}
                    disabled={(!track && !player?.connected) || Boolean(actionLoading)}
                    aria-label="Stop"
                    title="Stop"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-[#ece8f2] transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {actionLoading === "stop" ? (
                      <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                    ) : (
                      <i className="fas fa-stop" aria-hidden="true"></i>
                    )}
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-[#8a8499]">
                  <span className="w-9 shrink-0 text-right">{track ? formatTime(position) : "0:00"}</span>
                  <div className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-secondary to-gold-primary transition-[width] duration-1000 ease-linear"
                      style={{ width: `${track ? progress : 0}%` }}
                    ></div>
                  </div>
                  <span className="w-9 shrink-0">
                    {track && duration > 0 ? formatTime(duration) : "--:--"}
                  </span>
                </div>
              </div>

              <div className="hidden items-center justify-end gap-2 lg:flex">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#a9a3b7]">
                  <i className="fas fa-list-ul text-gold-primary/80" aria-hidden="true"></i>
                  {queueLength} queued
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#a9a3b7]">
                  <i className="fas fa-volume-high text-gold-primary/80" aria-hidden="true"></i>
                  {Number.isFinite(Number(player?.volume)) ? `${Number(player.volume)}%` : "100%"}
                </span>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
