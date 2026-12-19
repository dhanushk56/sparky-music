"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getUptimeLabel } from "@/lib/formatUptime";

export default function Footer() {
  const pathname = usePathname();
  const [stats, setStats] = useState({ servers: 0, users: 0, uptime: "--" });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/status", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const online = data.online === true || data.status === "online";
        setStats({
          servers: data.servers ?? 0,
          users: data.users ?? 0,
          uptime: online ? getUptimeLabel(data) : "Offline",
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (pathname === "/dashboard") return null;

  return (
    <footer className="bg-gradient-to-r from-dark-card/80 via-dark-bg/70 to-dark-card/80 border-t border-dark-border overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-r from-gold-primary/5 via-transparent to-gold-secondary/5"></div>
      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-primary to-gold-secondary flex items-center justify-center text-black font-orbitron font-black text-lg">
                S
              </div>
              <span className="text-2xl font-orbitron font-bold text-gold-primary">
                Sparky Music
              </span>
            </div>
            <p className="text-[#a9a3b7] text-sm leading-relaxed">
              A Discord music bot with playlists, live lyrics, autoplay and 24/7 mode.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-orbitron font-bold text-lg text-gold-primary">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/invite">Add Bot</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/commands">Commands</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/dashboard">Dashboard</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/premium">Premium</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/faq">FAQ</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/reviews">Reviews</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/partners">Partners</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/support">Support Server</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-orbitron font-bold text-lg text-gold-primary">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/privacy">Privacy Policy</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/terms">Terms of Use</Link></li>
              <li><Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/support">Contact Us</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-orbitron font-bold text-lg text-gold-primary">Statistics</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#a9a3b7]">Servers:</span><span className="font-semibold">{stats.servers}</span></div>
              <div className="flex justify-between"><span className="text-[#a9a3b7]">Users:</span><span className="font-semibold">{stats.users}</span></div>
              <div className="flex justify-between"><span className="text-[#a9a3b7]">Uptime:</span><span className="font-semibold text-[#8fc7a3]">{stats.uptime}</span></div>
            </div>
          </div>
        </div>

        <div className="border-t border-dark-border pt-8 text-center">
          <p className="text-[#a9a3b7] text-sm">
            © 2026 <span className="font-orbitron font-bold text-gold-primary">Sparky Music</span> Development. All rights reserved.
            | <Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/terms">Terms</Link>
            | <Link className="text-[#a9a3b7] hover:text-gold-primary transition" href="/privacy">Privacy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
