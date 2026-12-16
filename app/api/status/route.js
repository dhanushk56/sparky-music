import { NextResponse } from "next/server";
import { getBotStatus } from "@/lib/botApi";

function describeError(error) {
  const parts = [];
  const seen = new Set();

  const add = (err) => {
    if (!err || seen.has(err)) return;
    seen.add(err);

    if (typeof err === "string") {
      parts.push(err);
      return;
    }

    const message = [err.code, err.message].filter(Boolean).join(": ");
    if (message) parts.push(message);
    if (err.cause) add(err.cause);
    if (Array.isArray(err.errors)) err.errors.forEach(add);
  };

  add(error);
  return [...new Set(parts)].join(": ") || "Unknown error";
}

export async function GET() {
  try {
    const data = await getBotStatus();
    const online = data.online === true || data.status === "online";
    return NextResponse.json({
      status: online ? "online" : "offline",
      online,
      uptime: data.uptime ?? "0s",
      uptime_seconds: data.uptime_seconds ?? 0,
      servers: data.servers ?? 0,
      users: data.users ?? 0,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "offline",
        online: false,
        uptime: "0s",
        uptime_seconds: 0,
        servers: 0,
        users: 0,
        error: describeError(error),
      },
      { status: 200 }
    );
  }
}
