"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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

function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="glass-card rounded-2xl px-4 py-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a8499]">
        <i className={`fas ${icon} text-gold-primary`} aria-hidden="true"></i>
        {label}
      </div>
      <p className="truncate text-sm font-semibold text-[#ece8f2]">{value}</p>
    </div>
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
            <i className="fas fa-sliders" aria-hidden="true"></i>
            Sparky Dashboard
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
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [playLoading, setPlayLoading] = useState(false);
  const [playError, setPlayError] = useState("");
  const [artworkError, setArtworkError] = useState(false);
  const selectorRef = useRef(null);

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
    if (!modalOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !playLoading) {
        setModalOpen(false);
        setPlayError("");
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, playLoading]);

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
        const res = await fetch(
          `/api/dashboard/player?guildId=${encodeURIComponent(selectedId)}`,
          { cache: "no-store" }
        );
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && json.player) {
          setPlayer(json.player);
          setPosition(Math.max(0, Number(json.player.position) || 0));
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
  }, [selectedId, refreshTick, data]);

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
  const duration = Number(track?.duration) || 0;
  const progress = duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

  useEffect(() => {
    setArtworkError(false);
  }, [track?.thumbnail]);

  useEffect(() => {
    if (!track || !player?.playing || player?.paused) return;
    const timer = setInterval(() => {
      setPosition((prev) => (duration > 0 ? Math.min(prev + 1, duration) : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [player, track, duration]);

  const runAction = async (action) => {
    if (!selectedId || actionLoading) return;
    setActionLoading(action);
    setPlayerError("");
    try {
      const res = await fetch("/api/dashboard/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId: selectedId, action }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setNeedsLogin(true);
        setLoginNotice(json.error || "");
        setData(null);
        return;
      }
      if (!res.ok) {
        setPlayerError(json.error || "The bot did not accept that action.");
        return;
      }
      setRefreshTick((value) => value + 1);
    } catch {
      setPlayerError("Could not reach the bot.");
    } finally {
      setActionLoading(null);
    }
  };

  const closeModal = () => {
    if (playLoading) return;
    setModalOpen(false);
    setPlayError("");
  };

  const handlePlay = async (event) => {
    event.preventDefault();
    const value = query.trim();
    if (!value || playLoading) return;
    if (!selectedId) {
      setPlayError("Choose a server first.");
      return;
    }
    setPlayLoading(true);
    setPlayError("");
    try {
      const res = await fetch("/api/dashboard/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId: selectedId, action: "play", query: value }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setModalOpen(false);
        setNeedsLogin(true);
        setLoginNotice(json.error || "");
        setData(null);
        return;
      }
      if (!res.ok) {
        setPlayError(json.error || "Could not start that song.");
        return;
      }
      setModalOpen(false);
      setQuery("");
      setPlayError("");
      setRefreshTick((counter) => counter + 1);
    } catch {
      setPlayError("Could not reach the bot. Try again.");
    } finally {
      setPlayLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-[1240px] px-4 pb-12 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="glass-card h-[230px] animate-pulse rounded-[1.5rem]"></div>
          <div className="glass-card h-[460px] animate-pulse rounded-[1.75rem]"></div>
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
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#aaa4b8]">
            {loadError}
          </p>
          <button type="button" className="btn btn-primary" onClick={loadGuilds}>
            Try Again
          </button>
        </section>
      </main>
    );
  }

  if (!data) return null;

  const statusLabel = !selectedGuild
    ? "No server selected"
    : !track
      ? "Ready to play"
      : player?.paused
        ? "Paused"
        : player?.playing
          ? "Now playing"
          : "Connected";
  const isPaused = Boolean(player?.paused);
  const canPauseResume = Boolean(track) && Boolean(player?.connected || player?.playing || isPaused);

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-12 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="glass-card relative z-20 rounded-[1.5rem] p-4 sm:p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="logo-emblem flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-orbitron text-lg font-bold">
              S
            </div>
            <div className="min-w-0">
              <p className="font-orbitron text-base font-bold leading-tight text-[#f0ecf5]">
                Sparky Player
              </p>
              <p className="truncate text-xs text-[#8a8499]">Live bot dashboard</p>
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
              {player?.connected ? "Bot connected to voice" : "Bot not in voice"}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#777185]">
              Select a shared server, then use Play Now to control the bot.
            </p>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-primary">
                Dashboard
              </p>
              <h1 className="truncate text-xl font-orbitron font-bold text-[#f0ecf5] sm:text-2xl">
                {selectedGuild ? selectedGuild.name : "Your servers"}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!selectedId) return;
                setPickerOpen(false);
                setPlayError("");
                setModalOpen(true);
              }}
              disabled={!selectedId}
              className="btn btn-primary inline-flex w-full items-center justify-center gap-2 sm:w-auto sm:self-center disabled:cursor-not-allowed disabled:opacity-40"
            >
              <i className="fas fa-play" aria-hidden="true"></i>
              Play Now
            </button>
          </header>

          {playerError && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200">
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
            <>
              <section className="glass-card relative overflow-hidden rounded-[1.75rem] p-5 sm:p-8">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(183,168,214,0.1),transparent_46%)]"></div>
                <div className="relative grid grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
                  <div className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2a2238] to-[#14111c] shadow-[0_20px_50px_rgba(0,0,0,0.35)] md:mx-0">
                    {track?.thumbnail && !artworkError ? (
                      <img
                        src={track.thumbnail}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={() => setArtworkError(true)}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        {playerLoading && !player ? (
                          <i className="fas fa-spinner fa-spin text-3xl text-gold-primary/60" aria-hidden="true"></i>
                        ) : (
                          <i
                            className={`fas ${track ? "fa-music" : "fa-headphones"} text-5xl text-gold-primary/45`}
                            aria-hidden="true"
                          ></i>
                        )}
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/55 px-3 py-1 text-[11px] font-semibold text-[#ece8f2] backdrop-blur">
                      {statusLabel}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-primary">
                      Now Playing
                    </p>
                    {track ? (
                      track.uri ? (
                        <a
                          href={track.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block break-words font-orbitron text-2xl font-bold leading-tight text-[#f0ecf5] transition-colors hover:text-gold-primary sm:text-3xl"
                        >
                          {track.title}
                        </a>
                      ) : (
                        <h2 className="break-words font-orbitron text-2xl font-bold leading-tight text-[#f0ecf5] sm:text-3xl">
                          {track.title}
                        </h2>
                      )
                    ) : (
                      <h2 className="font-orbitron text-2xl font-bold leading-tight text-[#f0ecf5] sm:text-3xl">
                        Nothing playing yet
                      </h2>
                    )}
                    <p className="mt-2 text-base text-[#aaa4b8]">
                      {track
                        ? track.author
                        : "Press Play Now and enter a song name or link to start playback."}
                    </p>
                    {track?.requester && (
                      <p className="mt-1 text-xs text-[#8a8499]">
                        Requested by {track.requester}
                      </p>
                    )}

                    <div className="mt-6">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-gold-secondary to-gold-primary transition-[width] duration-1000 ease-linear"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                      <div className="mt-2 flex justify-between font-mono text-xs text-[#8a8499]">
                        <span>{track ? formatTime(position) : "00:00"}</span>
                        <span>{track && duration > 0 ? formatTime(duration) : "--:--"}</span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => runAction(isPaused ? "resume" : "pause")}
                        disabled={!canPauseResume || Boolean(actionLoading)}
                        aria-label={isPaused ? "Resume" : "Pause"}
                        title={isPaused ? "Resume" : "Pause"}
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold-primary text-[#1c1726] shadow-[0_8px_22px_rgba(140,122,180,0.25)] transition hover:bg-[#c8bae1] disabled:cursor-not-allowed disabled:opacity-40"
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
                        disabled={!track || Boolean(actionLoading)}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-[#ece8f2] transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {actionLoading === "skip" ? (
                          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                        ) : (
                          <i className="fas fa-forward-step" aria-hidden="true"></i>
                        )}
                        Skip
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction("stop")}
                        disabled={!track && !player?.connected}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-[#ece8f2] transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {actionLoading === "stop" ? (
                          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                        ) : (
                          <i className="fas fa-stop" aria-hidden="true"></i>
                        )}
                        Stop
                      </button>
                      <button
                        type="button"
                        onClick={() => setRefreshTick((value) => value + 1)}
                        aria-label="Refresh player"
                        title="Refresh"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-[#a9a3b7] transition-colors hover:bg-white/[0.08] hover:text-[#ece8f2]"
                      >
                        <i className="fas fa-rotate-right" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <InfoCard icon="fa-server" label="Server" value={selectedGuild.name} />
                <InfoCard
                  icon="fa-volume-high"
                  label="Voice Channel"
                  value={player?.voiceChannel || (player?.connected ? "Connected" : "Not connected")}
                />
                <InfoCard
                  icon="fa-list"
                  label="Queue"
                  value={
                    player
                      ? `${player.queueLength} ${player.queueLength === 1 ? "track" : "tracks"}`
                      : "—"
                  }
                />
              </div>
            </>
          )}
        </section>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="play-modal-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#191522] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-6"
            style={{ animation: "cardIn 0.35s var(--ease-smooth)" }}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="play-modal-title" className="font-orbitron text-xl font-bold text-[#f0ecf5]">
                  Play Now
                </h2>
                <p className="mt-1 text-sm text-[#aaa4b8]">
                  Enter a song name or paste a link.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={playLoading}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#a9a3b7] transition-colors hover:bg-white/[0.08] hover:text-[#ece8f2] disabled:opacity-40"
              >
                <i className="fas fa-xmark" aria-hidden="true"></i>
              </button>
            </div>
            <form onSubmit={handlePlay}>
              <label
                htmlFor="play-query"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#8a8499]"
              >
                Song name or link
              </label>
              <input
                id="play-query"
                type="text"
                autoFocus
                className="field-input w-full"
                placeholder="e.g. Kesariya or https://youtu.be/..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                disabled={playLoading}
              />
              {playError && (
                <p className="mt-2 text-sm text-[#e3a0a0]">{playError}</p>
              )}
              <p className="mt-2 text-xs leading-relaxed text-[#8a8499]">
                Join a voice channel in Discord first. Sparky will join you there and start playing.
              </p>
              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  className="btn btn-secondary w-full sm:w-auto"
                  onClick={closeModal}
                  disabled={playLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary inline-flex w-full items-center justify-center gap-2 sm:w-auto"
                  disabled={playLoading || !query.trim()}
                >
                  {playLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
                      Starting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-play" aria-hidden="true"></i>
                      Play
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
