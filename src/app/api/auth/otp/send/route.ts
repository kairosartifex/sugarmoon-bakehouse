import { NextResponse } from "next/server";
import {
  getSecureCookieOptions,
  normalizeIndianPhone,
  OTP_COOKIE_NAME,
  signOtpChallenge,
} from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { phone?: string };
    const phone = normalizeIndianPhone(body.phone ?? "");
    if (!phone) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian WhatsApp number." },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP; in preview mode without WHATSAPP_API_TOKEN, expose demoCode so testing works end-to-end.
    const hasWhatsAppProvider = Boolean(process.env.WHATSAPP_API_TOKEN);
    const code = hasWhatsAppProvider
      ? String(Math.floor(100000 + Math.random() * 900000))
      : "123456";

    const token = signOtpChallenge({
      phone,
      code,
      exp: Date.now() + 5 * 60 * 1000,
    });

    const res = NextResponse.json({
      sent: true,
      phone,
      demoCode: hasWhatsAppProvider ? undefined : code,
    });

    res.cookies.set(OTP_COOKIE_NAME, token, getSecureCookieOptions(5 * 60));
    return res;
  } catch {
    return NextResponse.json(
      { error: "Could not send WhatsApp OTP." },
      { status: 400 }
    );
  }
}
