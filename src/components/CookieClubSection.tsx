"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HOME_BEST_SELLERS } from "@/data/menu";
import { Button } from "./Button";
import { ProductCard } from "./ProductCard";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function CookieClubSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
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
      className="relative z-0 flex min-h-svh w-full flex-col justify-start overflow-x-clip bg-plum-violet pt-4 pb-20 text-primary sm:pt-6 sm:pb-24 lg:pt-8 lg:pb-28 xl:sticky xl:top-0"
    >
      <div className="site-grid gap-y-8 sm:gap-y-10">
        {/* Section Heading */}
        <div
          data-club-heading
          className="col-span-4 flex justify-center text-center md:col-span-8 lg:col-span-12"
        >
          <h2 className="w-full text-center font-primary text-[clamp(4.25rem,15vw,13.75rem)] leading-[0.84] tracking-[0.02em] text-primary uppercase whitespace-nowrap xl:text-[clamp(4.25rem,17.5vw,13.75rem)]">
            Cookie Club
          </h2>
        </div>

        {/* 3 Best-Seller Cards: 1-col mobile, 2-col tablet (768-1279px), 3-col desktop (1280px+) */}
        <div className="col-span-4 grid grid-cols-1 gap-5 md:col-span-8 md:grid-cols-2 lg:col-span-12 xl:grid-cols-3 lg:gap-6">
          {HOME_BEST_SELLERS.map((cookie) => (
            <ProductCard
              key={cookie.id}
              item={cookie}
              isActive={hoveredId === cookie.id}
              qty={quantities[cookie.id] ?? 0}
              onHoverStart={() => setHoveredId(cookie.id)}
              onHoverEnd={() => setHoveredId(null)}
              onToggleActive={() =>
                setHoveredId((prev) => (prev === cookie.id ? null : cookie.id))
              }
              onUpdateQty={(delta) => updateQuantity(cookie.id, delta)}
              animationAttr="data-club-card"
            />
          ))}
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
