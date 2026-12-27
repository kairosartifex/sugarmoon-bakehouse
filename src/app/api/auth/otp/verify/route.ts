import { NextResponse } from "next/server";
import {
  getSecureCookieOptions,
  normalizeIndianPhone,
  OTP_COOKIE_NAME,
  readOtpFromCookie,
  readSessionFromCookie,
  SESSION_COOKIE_NAME,
  signSession,
  type UserProfile,
} from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { phone?: string; otp?: string };
    const phone = normalizeIndianPhone(body.phone ?? "");
    const otp = (body.otp ?? "").trim();

    if (!phone || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter a valid 6-digit WhatsApp OTP." },
        { status: 400 }
      );
    }

    const challenge = await readOtpFromCookie();
    if (!challenge || challenge.phone !== phone || challenge.code !== otp) {
      return NextResponse.json(
        { error: "Invalid or expired OTP. Please request a new code." },
        { status: 401 }
      );
    }

    const existing = await readSessionFromCookie();
    const profile: UserProfile =
      existing && existing.phone === phone
        ? existing
        : {
            phone,
            name: "",
            address: "",
            instructions: "",
          };

    const res = NextResponse.json({ authenticated: true, user: profile });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      signSession(profile),
      getSecureCookieOptions(60 * 60 * 24 * 30)
    );
    res.cookies.set(OTP_COOKIE_NAME, "", getSecureCookieOptions(0));
    return res;
  } catch {
    return NextResponse.json(
      { error: "Verification failed. Please try again." },
      { status: 400 }
    );
  }
}
