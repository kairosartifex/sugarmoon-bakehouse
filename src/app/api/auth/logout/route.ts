import { NextResponse } from "next/server";
import { getSecureCookieOptions, SESSION_COOKIE_NAME } from "@/lib/session";

export async function POST() {
  const res = NextResponse.json({ authenticated: false, user: null });
  res.cookies.set(SESSION_COOKIE_NAME, "", getSecureCookieOptions(0));
  return res;
}
