export function formatUptime(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total <= 0) return "0s";

  const whole = Math.floor(total);
  const days = Math.floor(whole / 86400);
  const hours = Math.floor((whole % 86400) / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (parts.length === 0) parts.push(`${secs}s`);

  return parts.join(" ");
}

export function getUptimeLabel(data) {
  const raw = data?.uptime_seconds;
  if (raw !== null && raw !== undefined && raw !== "") {
    const seconds = Number(raw);
    if (Number.isFinite(seconds) && seconds >= 0) return formatUptime(seconds);
  }

  const uptime = typeof data?.uptime === "string" ? data.uptime.trim() : "";
  return uptime || "0s";
}
