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
  ShieldCheck,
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
  const { bagItems, totalCount, subtotal, updateQuantity, clearCart } = useCart();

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

  // Delivery & Bakery Instructions (auto-filled from HttpOnly session cookie)
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSnapshot, setOrderSnapshot] = useState<{
    orderId: string;
    total: number;
    summaryLines: string[];
  } | null>(null);

  // Auto-fetch user details & address from HttpOnly session cookie on mount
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
        // Ignore network errors on initial check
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
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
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
        phone?: string;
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
        authenticated?: boolean;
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
      instructions ? `Bakery Instructions: ${instructions}` : "",
      "",
      "Items:",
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
        {/* Header & 2-Step Zomato-Style Progress */}
        <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
          <h1 className="w-full text-center font-primary text-[clamp(3.75rem,13vw,10rem)] leading-[0.86] tracking-[0.02em] text-primary uppercase">
            Your <span className="text-border">Bag</span>
          </h1>

          {!orderSnapshot && totalCount > 0 ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-white p-1.5">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`rounded-full px-4 py-1.5 font-primary text-lg tracking-wide uppercase transition-colors duration-300 ${
                  step === 1
                    ? "bg-secondary text-primary"
                    : "text-primary/65 hover:text-primary"
                }`}
              >
                1. Review Bag
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`rounded-full px-4 py-1.5 font-primary text-lg tracking-wide uppercase transition-colors duration-300 ${
                  step === 2
                    ? "bg-secondary text-primary"
                    : "text-primary/65 hover:text-primary"
                }`}
              >
                2. Delivery &amp; Confirm
              </button>
            </div>
          ) : null}
        </div>

        {/* Order Confirmed State */}
        {orderSnapshot ? (
          <div
            data-bag-panel
            className="col-span-4 mx-auto w-full max-w-2xl rounded-3xl border border-primary bg-white p-6 text-center sm:p-10 md:col-span-8 lg:col-span-12"
          >
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-primary text-4xl tracking-wide text-primary uppercase sm:text-5xl">
              Order Ready ({orderSnapshot.orderId})
            </h2>
            <p className="mt-2 font-secondary text-sm leading-relaxed text-primary/80 sm:text-base">
              Your details and delivery address are saved securely in an HttpOnly cookie
              for one-tap checkout next time. Tap below to send your order straight to
              our kitchen on WhatsApp.
            </p>

            <div className="mt-6 rounded-2xl border border-primary/20 bg-surface p-4 text-left font-secondary text-sm text-primary">
              <p className="font-medium">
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
              <p className="mt-3 border-t border-primary/15 pt-2 font-primary text-2xl tracking-wide uppercase">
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
                Confirm On WhatsApp
              </a>
              <Button href="/menu" variant="primary">
                Order More
              </Button>
            </div>
          </div>
        ) : totalCount === 0 ? (
          /* Empty Bag State */
          <div
            data-bag-panel
            className="col-span-4 mx-auto flex w-full max-w-xl flex-col items-center rounded-3xl border border-primary bg-white p-8 text-center sm:p-12 md:col-span-8 lg:col-span-12"
          >
            <h2 className="font-primary text-4xl tracking-wide text-primary uppercase sm:text-5xl">
              Your Bag Is Empty
            </h2>
            <p className="mt-2 max-w-md font-secondary text-sm text-primary/75 sm:text-base">
              Add freshly baked cookies, brownies, brookies, or Korean cream cheese
              buns from our menu to start your order.
            </p>
            <Button href="/menu" variant="secondary" className="mt-6">
              Explore Menu
            </Button>
          </div>
        ) : step === 1 ? (
          /* STEP 1: Bag Items + Bakery Instructions */
          <>
            <div
              data-bag-panel
              className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-7"
            >
              {bagItems.map(({ item, qty, lineTotal }) => (
                <article
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-primary bg-white p-4 sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface sm:h-20 sm:w-20">
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="80px"
                        draggable={false}
                        className={
                          item.isPhotoFill
                            ? "object-cover object-center"
                            : "object-contain object-center p-1.5"
                        }
                      />
                    </div>
                    <div>
                      <h2 className="font-primary text-2xl leading-tight tracking-wide text-primary uppercase sm:text-[26px]">
                        {item.name}
                      </h2>
                      <p className="font-secondary text-xs text-primary/70 sm:text-sm">
                        {item.price} each
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() => updateQuantity(item.id, -1)}
                        className="h-9 w-9 sm:h-10 sm:w-10"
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
                        className="h-9 w-9 sm:h-10 sm:w-10"
                      >
                        <Plus className="h-4 w-4 stroke-[2.75] text-primary" aria-hidden="true" />
                      </Button>
                    </div>

                    <span className="font-secondary text-sm font-medium text-primary sm:text-base">
                      {lineTotal} ₹
                    </span>
                  </div>
                </article>
              ))}

              {/* Bakery Instructions */}
              <div className="rounded-2xl border border-primary bg-white p-5">
                <label
                  htmlFor="bakery-instructions"
                  className="block font-primary text-2xl tracking-wide text-primary uppercase"
                >
                  Instructions For The Bakery
                </label>
                <textarea
                  id="bakery-instructions"
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Warm before packing, gift note message, or delivery timing..."
                  className="mt-2 w-full resize-none rounded-xl border border-primary/25 bg-surface p-3 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                />
              </div>
            </div>

            {/* Step 1 Bill Summary */}
            <div
              data-bag-panel
              className="col-span-4 md:col-span-8 lg:col-span-5"
            >
              <div className="rounded-2xl border border-primary bg-white p-6 sm:p-7">
                <h2 className="font-primary text-3xl tracking-wide text-primary uppercase">
                  Order Summary
                </h2>

                <div className="mt-4 space-y-2.5 border-b border-primary/20 pb-4 font-secondary text-sm text-primary/80 sm:text-base">
                  <div className="flex justify-between">
                    <span>Items ({totalCount})</span>
                    <span>{subtotal} ₹</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fresh Batch Packaging</span>
                    <span>Included</span>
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
                  Proceed To Checkout
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* STEP 2: WhatsApp OTP + Auto-Fetched Address & Confirm */
          <>
            <div
              data-bag-panel
              className="col-span-4 md:col-span-8 lg:col-span-7"
            >
              <div className="rounded-2xl border border-primary bg-white p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-primary/15 pb-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 font-primary text-xl tracking-wide text-primary uppercase hover:opacity-70"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back To Bag
                  </button>

                  <span className="inline-flex items-center gap-1.5 font-secondary text-xs text-primary/70">
                    <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    HttpOnly Cookie Session
                  </span>
                </div>

                {sessionLoading ? (
                  <p className="py-10 text-center font-secondary text-sm text-primary/75">
                    Checking saved WhatsApp session...
                  </p>
                ) : !user ? (
                  /* WhatsApp Phone OTP Login */
                  <div className="mt-6">
                    <h2 className="font-primary text-3xl tracking-wide text-primary uppercase sm:text-4xl">
                      Verify With WhatsApp OTP
                    </h2>
                    <p className="mt-1 font-secondary text-sm text-primary/75">
                      Sign in once with your WhatsApp number. Your name and delivery
                      address stay saved in a secure HttpOnly cookie.
                    </p>

                    {!otpSent ? (
                      <form onSubmit={handleSendOtp} className="mt-5 flex flex-col gap-4">
                        <div>
                          <label
                            htmlFor="wa-phone"
                            className="block font-primary text-xl tracking-wide text-primary uppercase"
                          >
                            WhatsApp Phone Number *
                          </label>
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="inline-flex h-12 items-center rounded-xl border border-primary/25 bg-surface px-3.5 font-secondary text-sm font-medium text-primary">
                              +91
                            </span>
                            <input
                              id="wa-phone"
                              type="tel"
                              required
                              inputMode="numeric"
                              value={phoneInput}
                              onChange={(e) => setPhoneInput(e.target.value)}
                              placeholder="99301 67868"
                              className="h-12 w-full rounded-xl border border-primary/25 bg-surface px-4 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                            />
                          </div>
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
                        <div>
                          <label
                            htmlFor="wa-otp"
                            className="block font-primary text-xl tracking-wide text-primary uppercase"
                          >
                            Enter 6-Digit WhatsApp OTP
                          </label>
                          {demoHint ? (
                            <p className="mt-1 font-secondary text-xs text-primary/70">
                              Preview mode OTP: <span className="font-semibold">{demoHint}</span>
                            </p>
                          ) : null}
                          <input
                            id="wa-otp"
                            type="text"
                            required
                            inputMode="numeric"
                            maxLength={6}
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value)}
                            placeholder="123456"
                            className="mt-1.5 h-12 w-full rounded-xl border border-primary/25 bg-surface px-4 font-secondary text-base tracking-[0.25em] text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none"
                          />
                        </div>

                        {authError ? (
                          <p className="font-secondary text-sm text-red-700">{authError}</p>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            type="submit"
                            variant="secondary"
                            disabled={authBusy}
                          >
                            {authBusy ? "Verifying..." : "Verify & Continue"}
                          </Button>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpSent(false);
                              setAuthError(null);
                            }}
                            className="font-primary text-lg tracking-wide text-primary/75 uppercase hover:text-primary"
                          >
                            Change Number
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ) : (
                  /* Authenticated: Auto-filled Name, Address & Instructions */
                  <form onSubmit={handlePlaceOrder} className="mt-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-surface px-4 py-3">
                      <span className="font-secondary text-sm font-medium text-primary">
                        Verified WhatsApp: {user.phone}
                      </span>
                      <button
                        type="button"
                        onClick={handleSwitchAccount}
                        className="font-primary text-lg tracking-wide text-primary underline underline-offset-4 uppercase hover:opacity-70"
                      >
                        Switch Number
                      </button>
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="block font-primary text-xl tracking-wide text-primary uppercase"
                      >
                        Your Name *
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Riddhi Shah"
                        className="mt-1.5 h-12 w-full rounded-xl border border-primary/25 bg-surface px-4 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="flex items-center gap-1.5 font-primary text-xl tracking-wide text-primary uppercase"
                      >
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        Delivery Address *
                      </label>
                      <textarea
                        id="checkout-address"
                        rows={3}
                        required
                        autoComplete="street-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Flat / House No., Building, Street, Landmark, Pincode"
                        className="mt-1.5 w-full resize-none rounded-xl border border-primary/25 bg-surface p-3.5 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-instructions"
                        className="block font-primary text-xl tracking-wide text-primary uppercase"
                      >
                        Bakery Instructions
                      </label>
                      <input
                        id="checkout-instructions"
                        type="text"
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Warm before packing, gift note, etc."
                        className="mt-1.5 h-12 w-full rounded-xl border border-primary/25 bg-surface px-4 font-secondary text-sm text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none sm:text-base"
                      />
                    </div>

                    {authError ? (
                      <p className="font-secondary text-sm text-red-700">{authError}</p>
                    ) : null}

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="secondary"
                        disabled={placingOrder}
                        className="w-full"
                      >
                        {placingOrder ? "Confirming..." : `Place Order • ${subtotal} ₹`}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Step 2 Compact Order Recap */}
            <div
              data-bag-panel
              className="col-span-4 md:col-span-8 lg:col-span-5"
            >
              <div className="rounded-2xl border border-primary bg-white p-6 sm:p-7">
                <h2 className="font-primary text-3xl tracking-wide text-primary uppercase">
                  Your Items ({totalCount})
                </h2>
                <ul className="mt-4 space-y-2.5 border-b border-primary/20 pb-4 font-secondary text-sm text-primary/85">
                  {bagItems.map(({ item, qty, lineTotal }) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>
                        {qty}x {item.name}
                      </span>
                      <span className="shrink-0 font-medium">{lineTotal} ₹</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-baseline justify-between">
                  <span className="font-primary text-2xl tracking-wide uppercase">
                    Total
                  </span>
                  <span className="font-secondary text-xl font-semibold text-primary">
                    {subtotal} ₹
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
