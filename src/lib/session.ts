import crypto from "node:crypto";
import { cookies } from "next/headers";

export interface UserProfile {
  phone: string;
  name: string;
  address: string;
  instructions: string;
}

interface OtpChallenge {
  phone: string;
  code: string;
  exp: number;
}

export const SESSION_COOKIE_NAME = "sugarmoon_session";
export const OTP_COOKIE_NAME = "sugarmoon_otp";

function getSecret() {
  return (
    process.env.SESSION_SECRET ||
    "sugarmoon-bakehouse-local-dev-secret-change-in-prod"
  );
}

export function getSecureCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

function signPayload(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function verifyPayload<T>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function signSession(profile: UserProfile): string {
  return signPayload(profile);
}

export function signOtpChallenge(challenge: OtpChallenge): string {
  return signPayload(challenge);
}

export async function readSessionFromCookie(): Promise<UserProfile | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifyPayload<UserProfile>(token);
}

export async function readOtpFromCookie(): Promise<OtpChallenge | null> {
  const store = await cookies();
  const token = store.get(OTP_COOKIE_NAME)?.value;
  const challenge = verifyPayload<OtpChallenge>(token);
  if (!challenge || challenge.exp < Date.now()) return null;
  return challenge;
}

export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const tenDigits = digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0")
    ? digits.slice(1)
    : digits;
  if (!/^[6-9]\d{9}$/.test(tenDigits)) return null;
  return `+91 ${tenDigits}`;
}
