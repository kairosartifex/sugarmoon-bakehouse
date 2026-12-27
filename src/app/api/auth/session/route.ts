import { NextResponse } from "next/server";
import { readSessionFromCookie } from "@/lib/session";

export async function GET() {
  const user = await readSessionFromCookie();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({ authenticated: true, user });
}
