"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getUptimeLabel } from "@/lib/formatUptime";

export default function HomePage() {
  const [stats, setStats] = useState({ servers: 0, users: 0, uptime: "--" });

  useEffect(() => {
    fetch("/api/status")
      .then((res) => res.json())
      .then((data) => {
        const online = data.online === true || data.status === "online";
        setStats({
          servers: data.servers || 0,
          users: data.users || 0,
          uptime: online ? getUptimeLabel(data) : "Offline",
        });
      })
      .catch(() => setStats((s) => ({ ...s, uptime: "Offline" })));
  }, []);

  const features = [
    { icon: "fa-music", title: "High-Quality Playback", desc: "Play from YouTube, SoundCloud and more with queue, skip, loop, volume and audio filters." },
    { icon: "fa-image", title: "Now Playing Panel", desc: "A clean image card with the song, artist and live controls right in the voice channel chat." },
    { icon: "fa-closed-captioning", title: "Live Lyrics", desc: "Fetch lyrics or follow along with time-synced live lyrics while the song plays." },
    { icon: "fa-list", title: "Playlists", desc: "Save up to 3 playlists of 100 songs each, or import a YouTube playlist in one command." },
    { icon: "fa-wand-magic-sparkles", title: "Autoplay", desc: "When the queue runs out, Sparky keeps the music going with songs picked from a large library." },
    { icon: "fa-moon", title: "24/7 Mode", desc: "Keep the bot in your voice channel around the clock, even across restarts." },
    { icon: "fa-sliders", title: "Audio Filters", desc: "Bass boost, nightcore and other presets applied instantly." },
    { icon: "fa-tower-broadcast", title: "Smart Routing", desc: "Premium servers get extra routing bots so multiple voice channels can play at once." },
    { icon: "fa-crown", title: "Premium Tiers", desc: "Unlock 24/7, autoplay, a custom bot profile, no-prefix commands and more voice channels." },
  ];

  return (
    <div className="landing-root">
      {/* ==================== HERO ==================== */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden bg-transparent">
        <div className="absolute inset-0 bg-gradient-to-br from-gold-primary/[0.04] via-transparent to-gold-secondary/[0.03]"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="absolute top-20 -right-20 w-96 h-96 bg-gold-primary/[0.06] rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 -left-20 w-80 h-80 bg-gold-secondary/[0.04] rounded-full blur-3xl"></div>

        <div className="container mx-auto px-4 relative z-10 pt-32 lg:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="hero-content space-y-8 text-center lg:text-left">
              <div className="space-y-6">
                <div>
                  <div className="w-16 h-16 mx-auto lg:mx-0 mb-5 rounded-full bg-gradient-to-br from-gold-primary to-gold-secondary flex items-center justify-center text-[#1c1726] font-orbitron font-bold text-2xl">
                    S
                  </div>
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-orbitron font-bold mb-5 text-[#f0ecf5]">
                    Sparky <span className="text-gold-primary">Music</span>
                  </h1>
                </div>
                <h2 className="text-xl lg:text-2xl font-semibold font-orbitron text-gold-primary mb-5 text-center lg:text-left">
                  The Discord music bot
                </h2>
                <p className="text-lg lg:text-xl text-[#aaa4b8] leading-relaxed text-center lg:text-left">
                  Crystal-clear music for your Discord server — playlists, live lyrics, autoplay, 24/7 mode and a beautiful now-playing panel.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start">
                <Link href="/invite" className="btn-primary group w-full sm:w-auto flex items-center justify-center gap-2">
                  <i className="fab fa-discord text-lg"></i> Add to Discord
                </Link>
                <Link href="/commands" className="btn-secondary group w-full sm:w-auto flex items-center justify-center gap-2">
                  <i className="fas fa-terminal text-lg"></i> View Commands
                </Link>
              </div>
            </div>
            <div className="hero-image flex justify-center lg:justify-end">
              <div className="floating-container-clean w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#181522]/65 backdrop-blur-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-3 h-3 rounded-full bg-red-400/70"></span>
                  <span className="w-3 h-3 rounded-full bg-yellow-400/70"></span>
                  <span className="w-3 h-3 rounded-full bg-green-400/70"></span>
                  <span className="ml-auto text-xs text-[#8a8499] font-mono">Now Playing</span>
                </div>
                <div className="space-y-3">
                  {["▶  Play", "⏭  Skip", "🔁  Loop", "🔀  Shuffle"].map((row, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl border border-gold-primary/10 bg-white/[0.03] px-4 py-3">
                      <span className="text-sm text-[#d0cbd9]">{row}</span>
                      <span className="h-5 w-9 rounded-full bg-gold-primary/80 relative">
                        <span className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-[#1c1726]"></span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <a
          href="#core-capabilities"
          aria-label="Scroll to Core Capabilities"
          className="group absolute bottom-8 left-1/2 z-10 -translate-x-1/2 inline-flex flex-col items-center rounded-2xl px-4 py-2 text-[#9a94a8] hover:text-[#d5caea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-primary/40 transition-colors duration-500 cursor-pointer"
        >
          <span className="text-sm mb-2">Scroll to explore</span>
          <span className="w-6 h-10 border-2 border-gold-primary/35 group-hover:border-gold-primary/60 rounded-full flex justify-center relative transition-colors duration-500">
            <span className="w-1 h-3 bg-gold-primary/80 group-hover:bg-gold-primary rounded-full mt-2 animate-[scrollDot_2.6s_ease-in-out_infinite]"></span>
          </span>
        </a>
      </section>

      {/* ==================== CORE CAPABILITIES ==================== */}
      <section id="core-capabilities" className="pt-24 pb-12 relative overflow-hidden bg-[#121019]/55">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(183,168,214,0.05)_0%,transparent_50%)]"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-primary/[0.08] border border-gold-primary/[0.18] text-gold-primary font-mono text-sm mb-6 uppercase tracking-widest">
              <i className="fas fa-bolt"></i> Core Capabilities
            </div>
            <h2 className="text-3xl lg:text-4xl font-orbitron font-bold mb-6 text-[#f0ecf5]">
              Everything Your <br /><span className="gradient-text">Music Needs</span>
            </h2>
            <p className="text-xl text-[#aaa4b8] max-w-2xl mx-auto leading-relaxed">
              Playback, playlists, lyrics and more — built only for music.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.slice(0, 9).map((feature, index) => (
              <div key={index} className="relative group [perspective:1000px] h-full feature-card" style={{ transitionDelay: `${(index % 3) * 90}ms` }}>
                                <div className="relative h-full overflow-hidden bg-white/[0.03] backdrop-blur-2xl border border-gold-primary/15 rounded-2xl p-8 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#1d1928]/60 group-hover:border-gold-primary/30 group-hover:-translate-y-0.5">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gold-primary/[0.06] rounded-full blur-[50px] pointer-events-none group-hover:bg-gold-primary/[0.1] transition-colors duration-700"></div>
                  <div className="w-11 h-11 rounded-xl bg-gold-primary/[0.08] border border-gold-primary/15 flex items-center justify-center mb-4"><i className={`fas ${feature.icon} text-gold-primary text-lg`}></i></div>
                  <h3 className="text-xl font-orbitron font-bold text-[#ede8f3] mb-3 group-hover:text-gold-primary transition-colors duration-500">
                    {feature.title}
                  </h3>
                  <p className="text-[#aaa4b8] text-sm leading-relaxed group-hover:text-[#c9c3d4] transition-colors duration-500 relative z-10">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== WHY CHOOSE ==================== */}
      <section className="py-24 relative bg-[#111017]/45 border-t border-white/[0.05]">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-primary/[0.08] border border-gold-primary/[0.18] text-gold-primary font-mono text-sm mb-6 uppercase tracking-widest">
              <i className="fas fa-star"></i> The Sparky Advantage
            </div>
            <h2 className="text-3xl lg:text-4xl font-orbitron font-bold text-[#f0ecf5] mb-6">
              Why Choose <span className="gradient-text">Sparky Music?</span>
            </h2>
            <p className="text-xl text-[#aaa4b8] max-w-2xl mx-auto leading-relaxed">
              Everything you need for music in your server.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: "fa-headphones", title: "Great Sound", desc: "Powered by Lavalink for stable, low-latency streaming." },
              { icon: "fa-gauge-high", title: "Fast & Reliable", desc: "Smart routing spreads load across bots so playback stays smooth." },
              { icon: "fa-users", title: "Built for Servers", desc: "Voice-channel controls only work for people actually listening." },
              { icon: "fa-image", title: "Beautiful Panels", desc: "Modern image cards and clean controls for every song." },
              { icon: "fa-bolt", title: "Setup in Minutes", desc: "Invite the bot, join a voice channel and use /play." },
              { icon: "fa-crown", title: "Optional Premium", desc: "Everything core is free; premium adds 24/7, autoplay and more channels." },
            ].map((item, i) => (
              <div key={i} className="relative group scroll-reveal-card">
                <div className="relative bg-white/[0.03] backdrop-blur-2xl border border-gold-primary/15 rounded-2xl p-8 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#1d1928]/50 group-hover:border-gold-primary/30 group-hover:-translate-y-0.5">
                  <div className="w-11 h-11 rounded-xl bg-gold-primary/[0.08] border border-gold-primary/15 flex items-center justify-center mb-4"><i className={`fas ${item.icon} text-gold-primary text-lg`}></i></div>
                  <h3 className="text-xl font-orbitron font-bold text-[#ede8f3] mb-3">{item.title}</h3>
                  <p className="text-[#aaa4b8] text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-14">
            <Link href="/commands" className="btn-secondary inline-flex items-center gap-2 px-8 py-4">
              <i className="fas fa-terminal"></i> Explore All Commands
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== STATISTICS ==================== */}
      <section className="py-16 relative bg-[#0f0e15]/55 border-t border-white/[0.05]">
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto text-center">
            <div className="relative group scroll-reveal-card">
              <div className="bg-white/[0.03] backdrop-blur-2xl border border-gold-primary/15 rounded-2xl p-8 group-hover:border-gold-primary/30 group-hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <div className="text-3xl font-orbitron font-bold text-gold-primary mb-2">{stats.servers || 0}</div>
                <p className="text-[#aaa4b8] text-sm uppercase tracking-wider">Active Servers</p>
              </div>
            </div>
            <div className="relative group scroll-reveal-card">
              <div className="bg-white/[0.03] backdrop-blur-2xl border border-gold-primary/15 rounded-2xl p-8 group-hover:border-gold-primary/30 group-hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <div className="text-3xl font-orbitron font-bold text-gold-primary mb-2">{stats.users || 0}</div>
                <p className="text-[#aaa4b8] text-sm uppercase tracking-wider">Global Users</p>
              </div>
            </div>
            <div className="relative group scroll-reveal-card">
              <div className="bg-white/[0.03] backdrop-blur-2xl border border-gold-primary/15 rounded-2xl p-8 group-hover:border-gold-primary/30 group-hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <div className="text-3xl font-orbitron font-bold text-gold-primary mb-2 whitespace-nowrap">{stats.uptime}</div>
                <p className="text-[#aaa4b8] text-sm uppercase tracking-wider">System Uptime</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="py-24 relative overflow-hidden bg-[#111017]/45 border-t border-white/[0.05]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(183,168,214,0.055)_0%,transparent_60%)] pointer-events-none"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="mb-10 inline-block relative group">
                        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-gold-primary to-gold-secondary flex items-center justify-center text-[#1c1726] font-orbitron font-bold text-3xl z-10">
              S
            </div>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-orbitron font-bold text-[#f0ecf5] mb-6">
            Start the music<br />
            <span className="gradient-text">in seconds.</span>
          </h2>
          <p className="text-lg md:text-xl text-[#c4bfce] mb-12 max-w-2xl mx-auto leading-relaxed">
            Join the communities already listening with Sparky Music.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 items-center justify-center">
            <Link href="/invite" className="btn-primary group flex items-center justify-center gap-2 px-8 py-4 w-full sm:w-auto">
              <i className="fab fa-discord text-xl"></i> Add to Discord
            </Link>
            <Link href="/commands" className="btn-secondary group flex items-center justify-center gap-2 px-8 py-4 w-full sm:w-auto">
              <i className="fas fa-terminal text-xl"></i> View Commands
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
