import { NextResponse } from "next/server";
import { getAuthorizeUrl } from "@/lib/discord";

function safeNextPath(value) {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

export async function GET(request) {
  const url = new URL(request.url);
  const next = safeNextPath(url.searchParams.get("next"));
  const redirectUri = new URL("/api/auth/callback", request.url).toString();
  return NextResponse.redirect(getAuthorizeUrl(redirectUri, { state: next || undefined }));
}
