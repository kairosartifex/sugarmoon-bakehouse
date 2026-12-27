"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Button } from "./Button";
import { SolidBagIcon } from "./Navbar";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface CookieItem {
  id: string;
  name: string;
  price: string;
  subtitle: string;
  image: string;
  hoverImage: string;
  alt: string;
  hoverAlt: string;
}

const BEST_SELLERS: CookieItem[] = [
  {
    id: "choco-chip",
    name: "Choco Chip",
    price: "75.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/choco-chip.avif",
    hoverImage: "/assets/best_sellers/choco-chip-hover.avif",
    alt: "Choco Chip freshly baked eggless cookie",
    hoverAlt: "Choco Chip cookie broken in half showing gooey chocolate chunks",
  },
  {
    id: "lotus-biscoff",
    name: "Lotus Biscoff",
    price: "100 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/lotus-biscoff.avif",
    hoverImage: "/assets/best_sellers/lotus-biscoff-hover.avif",
    alt: "Lotus Biscoff freshly baked eggless cookie",
    hoverAlt: "Lotus Biscoff cookie broken in half with caramel spread",
  },
  {
    id: "red-velvet",
    name: "Red Velvet",
    price: "90.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/red-velvet.avif",
    hoverImage: "/assets/best_sellers/red-velvet-hover.avif",
    alt: "Red Velvet freshly baked eggless cookie with white chocolate chunks",
    hoverAlt: "Red Velvet cookie broken in half showing white chocolate center",
  },
];

export function CookieClubSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      });

      tl.fromTo(
        "[data-club-heading]",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform",
        }
      )
        .fromTo(
          "[data-club-card]",
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.14,
            ease: "power3.out",
            force3D: true,
            clearProps: "transform",
          },
          "-=0.35"
        )
        .fromTo(
          "[data-club-cta]",
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            force3D: true,
            clearProps: "transform",
          },
          "-=0.35"
        );

      ScrollTrigger.refresh();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="cookie-club"
      ref={sectionRef}
      aria-label="Cookie Club best sellers"
      className="relative z-10 flex min-h-svh w-full flex-col justify-center overflow-x-clip bg-plum-violet py-20 text-primary sm:py-24 lg:py-28"
    >
      <div className="site-grid gap-y-8 sm:gap-y-10">
        {/* Section Heading */}
        <div
          data-club-heading
          className="col-span-4 flex justify-center text-center md:col-span-8 lg:col-span-12"
        >
          <h2 className="w-full text-center font-primary text-[clamp(4.25rem,17.5vw,13.75rem)] leading-[0.84] tracking-[0.02em] text-primary uppercase whitespace-nowrap">
            Cookie Club
          </h2>
        </div>

        {/* 3 Best-Seller Cookie Cards */}
        <div className="col-span-4 grid grid-cols-1 gap-5 md:col-span-8 md:grid-cols-3 lg:col-span-12 lg:gap-6">
          {BEST_SELLERS.map((cookie) => {
            const isActive = hoveredId === cookie.id;
            const qty = quantities[cookie.id] ?? 0;
            return (
              <article
                key={cookie.id}
                data-club-card
                onMouseEnter={() => setHoveredId(cookie.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() =>
                  setHoveredId((prev) => (prev === cookie.id ? null : cookie.id))
                }
                className="group relative flex flex-col justify-between rounded-2xl border border-primary bg-white p-5 sm:p-6"
              >
                {/* Top-Right Bag / Inline Quantity Stepper */}
                <div className="relative flex min-h-11 items-center justify-end">
                  <div
                    className={`transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
                      qty === 0
                        ? "pointer-events-auto scale-100 opacity-100"
                        : "pointer-events-none scale-75 opacity-0"
                    }`}
                  >
                    <Button
                      type="button"
                      variant="surface"
                      size="icon"
                      tabIndex={qty === 0 ? 0 : -1}
                      aria-hidden={qty > 0}
                      aria-label={`Add ${cookie.name} to bag`}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateQuantity(cookie.id, 1);
                      }}
                      className="h-11 w-11 border border-primary/50"
                    >
                      <SolidBagIcon className="h-5 w-5 text-primary" />
                    </Button>
                  </div>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    aria-hidden={qty === 0}
                    className={`absolute top-1/2 right-0 inline-flex origin-right -translate-y-1/2 items-center gap-1.5 transition-[opacity,transform] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
                      qty > 0
                        ? "pointer-events-auto translate-x-0 scale-100 opacity-100"
                        : "pointer-events-none translate-x-3 scale-75 opacity-0"
                    }`}
                  >
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      tabIndex={qty > 0 ? 0 : -1}
                      aria-label={`Decrease ${cookie.name} quantity`}
                      onClick={() => updateQuantity(cookie.id, -1)}
                      className="h-10 w-10 sm:h-11 sm:w-11"
                    >
                      <Minus className="h-4 w-4 stroke-[2.75] text-primary" aria-hidden="true" />
                    </Button>

                    <span
                      aria-live="polite"
                      className="inline-flex h-10 w-8 items-center justify-center font-primary text-2xl leading-none text-primary tabular-nums select-none"
                    >
                      {qty}
                    </span>

                    <Button
                      type="button"
                      variant="plum"
                      size="icon"
                      tabIndex={qty > 0 ? 0 : -1}
                      aria-label={`Increase ${cookie.name} quantity`}
                      onClick={() => updateQuantity(cookie.id, 1)}
                      className="h-10 w-10 sm:h-11 sm:w-11"
                    >
                      <Plus className="h-4 w-4 stroke-[2.75] text-primary" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {/* Cookie Photo Crossfade (Whole -> Broken Gooey Halves on Hover/Tap) */}
                <div className="relative my-3 aspect-[4/3.2] w-full overflow-hidden">
                  <Image
                    src={cookie.image}
                    alt={cookie.alt}
                    fill
                    sizes="(max-width: 768px) 75vw, 24vw"
                    draggable={false}
                    className={`object-contain object-center p-6 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] select-none sm:p-7 ${
                      isActive ? "scale-95 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Image
                    src={cookie.hoverImage}
                    alt={cookie.hoverAlt}
                    fill
                    sizes="(max-width: 768px) 75vw, 24vw"
                    draggable={false}
                    className={`object-contain object-center p-6 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] select-none sm:p-7 ${
                      isActive ? "scale-105 opacity-100" : "scale-95 opacity-0"
                    }`}
                  />
                </div>

                {/* Card Footer: Title, Price & Subtitle */}
                <div className="border-t border-primary/30 pt-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-primary text-2xl tracking-wide text-primary uppercase sm:text-[28px]">
                      {cookie.name}
                    </h3>
                    <span className="font-secondary text-lg font-medium tracking-normal text-primary sm:text-xl">
                      {cookie.price}
                    </span>
                  </div>
                  <p className="mt-0.5 font-secondary text-xs text-primary/75 sm:text-sm">
                    {cookie.subtitle}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* View All CTA */}
        <div
          data-club-cta
          className="col-span-4 flex justify-center md:col-span-8 lg:col-span-12"
        >
          <Button href="/menu" variant="secondary">
            View All
          </Button>
        </div>
      </div>
    </section>
  );
}
