import { NextResponse } from "next/server";
import { exchangeCode, fetchDiscordUser } from "@/lib/discord";
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_COOKIE_MAX_AGE } from "@/lib/session";

function safeNextPath(value) {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("state")) || "/reviews";

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=auth_failed", request.url));
  }

  const redirectUri = new URL("/api/auth/callback", request.url).toString();

  try {
    const tokenData = await exchangeCode(code, redirectUri);
    const user = await fetchDiscordUser(tokenData.access_token);

    const session = await createSessionToken({
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      accessToken: tokenData.access_token,
    });

    const response = NextResponse.redirect(new URL(next, request.url));
    response.cookies.set(SESSION_COOKIE_NAME, session, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_COOKIE_MAX_AGE,
    });
    return response;
  } catch (err) {
    console.error("Discord OAuth callback failed:", err);
    return NextResponse.redirect(new URL("/login?error=auth_failed", request.url));
  }
}
