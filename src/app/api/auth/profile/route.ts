import { NextResponse } from "next/server";
import {
  getSecureCookieOptions,
  readSessionFromCookie,
  SESSION_COOKIE_NAME,
  signSession,
  type UserProfile,
} from "@/lib/session";

export async function PUT(req: Request) {
  const existing = await readSessionFromCookie();
  if (!existing) {
    return NextResponse.json(
      { error: "Verify your WhatsApp number first." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as Partial<UserProfile>;
    const updated: UserProfile = {
      phone: existing.phone,
      name: (body.name ?? existing.name).trim().slice(0, 80),
      address: (body.address ?? existing.address).trim().slice(0, 300),
      instructions: (body.instructions ?? existing.instructions)
        .trim()
        .slice(0, 240),
    };

    const res = NextResponse.json({ authenticated: true, user: updated });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      signSession(updated),
      getSecureCookieOptions(60 * 60 * 24 * 30)
    );
    return res;
  } catch {
    return NextResponse.json(
      { error: "Could not save delivery details." },
      { status: 400 }
    );
  }
}
