"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { EASE_SMOOTH } from "@/lib/ease";
import type { UserProfile } from "@/lib/session";
import { Button } from "./Button";
import { useCart } from "./CartContext";

gsap.registerPlugin(useGSAP);

const KITCHEN_WHATSAPP = "919930167868";

export function BagClient() {
  const containerRef = useRef<HTMLElement>(null);
  const {
    bagItems,
    totalCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<1 | 2>(1);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);

  // WhatsApp OTP state
  const [phoneInput, setPhoneInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [demoHint, setDemoHint] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Delivery & Bakery Instructions (auto-fetched from HttpOnly cookie)
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSnapshot, setOrderSnapshot] = useState<{
    orderId: string;
    total: number;
    summaryLines: string[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          authenticated: boolean;
          user: UserProfile | null;
        };
        if (active && data.authenticated && data.user) {
          setUser(data.user);
          setPhoneInput(data.user.phone.replace("+91 ", ""));
          setName(data.user.name);
          setAddress(data.user.address);
          setInstructions(data.user.instructions);
        }
      } catch {
        // Ignore initial network errors
      } finally {
        if (active) setSessionLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      gsap.fromTo(
        "[data-bag-panel]",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: EASE_SMOOTH,
          force3D: true,
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [step, Boolean(orderSnapshot)] }
  );

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput }),
      });
      const data = (await res.json()) as {
        sent?: boolean;
        demoCode?: string;
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error ?? "Could not send OTP.");
        return;
      }
      setOtpSent(true);
      setDemoHint(data.demoCode ?? null);
    } catch {
      setAuthError("Network error while sending OTP.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput, otp: otpInput }),
      });
      const data = (await res.json()) as {
        user?: UserProfile;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setAuthError(data.error ?? "Invalid OTP.");
        return;
      }
      setUser(data.user);
      setName((prev) => prev || data.user!.name);
      setAddress((prev) => prev || data.user!.address);
      setInstructions((prev) => prev || data.user!.instructions);
      setOtpSent(false);
      setOtpInput("");
      setDemoHint(null);
    } catch {
      setAuthError("Network error while verifying OTP.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSwitchAccount = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOtpSent(false);
    setOtpInput("");
    setDemoHint(null);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || bagItems.length === 0) return;

    setAuthError(null);
    setPlacingOrder(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address, instructions }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error ?? "Could not save delivery details.");
        return;
      }
      setUser(data.user);

      const orderId = `SM-${Math.floor(1000 + Math.random() * 9000)}`;
      const summaryLines = bagItems.map(
        (entry) => `${entry.qty}x ${entry.item.name} (${entry.lineTotal} ₹)`
      );
      setOrderSnapshot({
        orderId,
        total: subtotal,
        summaryLines,
      });
      clearCart();
    } catch {
      setAuthError("Could not place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  const buildWhatsAppOrderUrl = () => {
    if (!orderSnapshot || !user) return `https://wa.me/${KITCHEN_WHATSAPP}`;
    const lines = [
      `New Order ${orderSnapshot.orderId} - Sugarmoon Bakehouse`,
      `Name: ${name}`,
      `WhatsApp: ${user.phone}`,
      `Address: ${address}`,
      instructions ? `Bakery Note: ${instructions}` : "",
      "",
      ...orderSnapshot.summaryLines,
      `Total: ${orderSnapshot.total} ₹`,
    ].filter(Boolean);
    return `https://wa.me/${KITCHEN_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <main
      ref={containerRef}
      className="min-h-svh w-full overflow-x-clip bg-surface pt-28 pb-36 text-primary sm:pt-32 sm:pb-44 xl:pt-36"
    >
      <div className="site-grid gap-y-8 sm:gap-y-10">
        {/* Heading + Clean Step Strip */}
        <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
          <h1 className="w-full text-center font-primary text-[clamp(3.75rem,13vw,10rem)] leading-[0.86] tracking-[0.02em] text-primary uppercase">
            Your <span className="text-border">Bag</span>
          </h1>

          {!orderSnapshot && totalCount > 0 ? (
            <div className="mt-5 flex items-center gap-6 font-primary text-2xl tracking-wide uppercase">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`border-b-2 pb-1 transition-colors duration-300 ${
                  step === 1
                    ? "border-primary text-primary"
                    : "border-transparent text-primary/45 hover:text-primary"
                }`}
              >
                01. Bag
              </button>
              <span className="text-primary/30">/</span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`border-b-2 pb-1 transition-colors duration-300 ${
                  step === 2
                    ? "border-primary text-primary"
                    : "border-transparent text-primary/45 hover:text-primary"
                }`}
              >
                02. Delivery
              </button>
            </div>
          ) : null}
        </div>

        {/* Confirmed Order */}
        {orderSnapshot ? (
          <div
            data-bag-panel
            className="col-span-4 mx-auto w-full max-w-xl rounded-3xl border border-primary bg-white p-7 text-center sm:p-10 md:col-span-8 lg:col-span-12"
          >
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-primary text-4xl tracking-wide text-primary uppercase sm:text-5xl">
              Order Confirmed ({orderSnapshot.orderId})
            </h2>
            <p className="mt-2 font-secondary text-sm leading-relaxed text-primary/75 sm:text-base">
              Your name, WhatsApp number, and address are saved for one-tap checkout next
              time. Send your order straight to our kitchen below.
            </p>

            <div className="mt-6 rounded-2xl bg-surface p-5 text-left font-secondary text-sm text-primary">
              <p className="font-semibold">
                {name} • {user?.phone}
              </p>
              <p className="mt-1 text-primary/80">{address}</p>
              {instructions ? (
                <p className="mt-1 text-primary/75">Note: {instructions}</p>
              ) : null}
              <ul className="mt-3 space-y-1 border-t border-primary/15 pt-3">
                {orderSnapshot.summaryLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-3 border-t border-primary/15 pt-2.5 font-primary text-2xl tracking-wide uppercase">
                Total: {orderSnapshot.total} ₹
              </p>
            </div>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={buildWhatsAppOrderUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-secondary px-8 font-primary text-2xl tracking-wide text-primary uppercase transition-transform active:scale-95"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Send On WhatsApp
              </a>
              <Button href="/menu" variant="primary">
                Back To Menu
              </Button>
            </div>
          </div>
        ) : totalCount === 0 ? (
          /* Empty State */
          <div
            data-bag-panel
            className="col-span-4 mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl border border-primary bg-white p-8 text-center sm:p-12 md:col-span-8 lg:col-span-12"
          >
            <h2 className="font-primary text-4xl tracking-wide text-primary uppercase sm:text-5xl">
              Nothing In Your Bag Yet
            </h2>
            <p className="mt-2 font-secondary text-sm text-primary/75 sm:text-base">
              Pick your favourites from our 100% eggless cookies, brownies, brookies, and
              Korean buns.
            </p>
            <Button href="/menu" variant="secondary" className="mt-6">
              Browse Menu
            </Button>
          </div>
        ) : step === 1 ? (
          /* STEP 1: Unified Item List + Bill Card */
          <>
            <div
              data-bag-panel
              className="col-span-4 rounded-3xl border border-primary bg-white p-5 sm:p-7 md:col-span-8 lg:col-span-7"
            >
              <div className="mb-3 flex items-center justify-between border-b border-primary/15 pb-3">
                <span className="font-primary text-2xl tracking-wide text-primary uppercase">
                  Items ({bagItems.length})
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-secondary text-xs font-medium text-primary/70 transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear Bag
                </button>
              </div>

              <div className="divide-y divide-primary/15">
                {bagItems.map(({ item, qty, lineTotal }) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface sm:h-18 sm:w-18">
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          sizes="72px"
                          draggable={false}
                          className={
                            item.isPhotoFill
                              ? "object-cover object-center"
                              : "object-contain object-center p-1.5"
                          }
                        />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate font-primary text-2xl leading-tight tracking-wide text-primary uppercase">
                          {item.name}
                        </h2>
                        <p className="font-secondary text-xs text-primary/65 sm:text-sm">
                          {item.price}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() => updateQuantity(item.id, -1)}
                          className="h-9 w-9"
                        >
                          <Minus className="h-4 w-4 stroke-[2.75] text-primary" aria-hidden="true" />
                        </Button>

                        <span className="inline-flex h-9 w-7 items-center justify-center font-primary text-2xl leading-none text-primary tabular-nums select-none">
                          {qty}
                        </span>

                        <Button
                          type="button"
                          variant="plum"
                          size="icon"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() => updateQuantity(item.id, 1)}
                          className="h-9 w-9"
                        >
                          <Plus className="h-4 w-4 stroke-[2.75] text-primary" aria-hidden="true" />
                        </Button>
                      </div>

                      <span className="w-16 text-right font-secondary text-sm font-semibold whitespace-nowrap text-primary sm:text-base">
                        {lineTotal} ₹
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-primary/50 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Inline Kitchen Note */}
              <div className="mt-5 border-t border-primary/15 pt-5">
                <label
                  htmlFor="bakery-instructions"
                  className="block font-primary text-xl tracking-wide text-primary uppercase"
                >
                  Instructions For The Bakery
                </label>
                <input
                  id="bakery-instructions"
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Warm before packing, gift note, delivery timing..."
                  className="mt-2 h-11 w-full rounded-xl border border-primary/20 bg-surface px-3.5 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Bill Card */}
            <div data-bag-panel className="col-span-4 md:col-span-8 lg:col-span-5">
              <div className="rounded-3xl border border-primary bg-white p-6 sm:p-7">
                <h2 className="font-primary text-3xl tracking-wide text-primary uppercase">
                  Bill Details
                </h2>

                <div className="mt-4 space-y-2.5 border-b border-primary/15 pb-4 font-secondary text-sm text-primary/80 sm:text-base">
                  <div className="flex justify-between">
                    <span>Item Total ({totalCount})</span>
                    <span>{subtotal} ₹</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fresh Batch Packaging</span>
                    <span>Free</span>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between">
                  <span className="font-primary text-2xl tracking-wide uppercase">
                    To Pay
                  </span>
                  <span className="font-secondary text-xl font-semibold text-primary">
                    {subtotal} ₹
                  </span>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setStep(2)}
                  className="mt-6 w-full"
                >
                  Continue To Delivery
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* STEP 2: Single Clean Delivery & WhatsApp OTP Card */
          <div
            data-bag-panel
            className="col-span-4 mx-auto w-full max-w-2xl rounded-3xl border border-primary bg-white p-6 sm:p-8 md:col-span-8 lg:col-span-12"
          >
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 font-primary text-xl tracking-wide text-primary uppercase hover:opacity-70"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back To Bag ({totalCount} items • {subtotal} ₹)
            </button>

            {sessionLoading ? (
              <p className="py-10 text-center font-secondary text-sm text-primary/70">
                Loading your saved details...
              </p>
            ) : !user ? (
              <div className="mt-6">
                <h2 className="font-primary text-3xl tracking-wide text-primary uppercase sm:text-4xl">
                  Quick WhatsApp Verify
                </h2>
                <p className="mt-1 font-secondary text-sm text-primary/75">
                  We remember your name and address automatically for your next order.
                </p>

                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="mt-5 flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-12 items-center rounded-xl border border-primary/20 bg-surface px-3.5 font-secondary text-sm font-medium text-primary">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="WhatsApp number (e.g. 99301 67868)"
                        className="h-12 w-full rounded-xl border border-primary/20 bg-surface px-4 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                      />
                    </div>

                    {authError ? (
                      <p className="font-secondary text-sm text-red-700">{authError}</p>
                    ) : null}

                    <Button
                      type="submit"
                      variant="secondary"
                      disabled={authBusy}
                      className="w-full sm:w-auto"
                    >
                      {authBusy ? "Sending..." : "Send WhatsApp OTP"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="mt-5 flex flex-col gap-4">
                    {demoHint ? (
                      <p className="font-secondary text-xs text-primary/70">
                        Preview OTP: <span className="font-semibold">{demoHint}</span>
                      </p>
                    ) : null}
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="h-12 w-full rounded-xl border border-primary/20 bg-surface px-4 font-secondary text-base tracking-[0.2em] text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none"
                    />

                    {authError ? (
                      <p className="font-secondary text-sm text-red-700">{authError}</p>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                      <Button type="submit" variant="secondary" disabled={authBusy}>
                        {authBusy ? "Verifying..." : "Verify & Continue"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setAuthError(null);
                        }}
                        className="font-primary text-lg tracking-wide text-primary/70 uppercase hover:text-primary"
                      >
                        Change Number
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="mt-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-4 py-3">
                  <span className="font-secondary text-sm font-medium text-primary">
                    {user.phone}
                  </span>
                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    className="font-primary text-lg tracking-wide text-primary underline underline-offset-4 uppercase hover:opacity-70"
                  >
                    Switch Number
                  </button>
                </div>

                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="h-12 w-full rounded-xl border border-primary/20 bg-surface px-4 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                />

                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-primary/60"
                    aria-hidden="true"
                  />
                  <textarea
                    rows={3}
                    required
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / House No., Building, Street, Landmark, Pincode *"
                    className="w-full resize-none rounded-xl border border-primary/20 bg-surface py-3 pr-4 pl-10 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                  />
                </div>

                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Bakery instructions (optional)"
                  className="h-12 w-full rounded-xl border border-primary/20 bg-surface px-4 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                />

                {authError ? (
                  <p className="font-secondary text-sm text-red-700">{authError}</p>
                ) : null}

                <Button
                  type="submit"
                  variant="secondary"
                  disabled={placingOrder}
                  className="mt-2 w-full"
                >
                  {placingOrder ? "Placing Order..." : `Place Order • ${subtotal} ₹`}
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
