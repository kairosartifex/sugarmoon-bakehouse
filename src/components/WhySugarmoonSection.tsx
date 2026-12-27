"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Exact cubic-bezier(x1, y1, x2, y2) easing evaluator for GSAP. */
function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const sampleY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;

  return (progress: number) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    let low = 0;
    let high = 1;
    let mid = progress;
    for (let i = 0; i < 12; i++) {
      mid = (low + high) * 0.5;
      if (sampleX(mid) < progress) {
        low = mid;
      } else {
        high = mid;
      }
    }
    return sampleY(mid);
  };
}

const EASE_CURVE = createCubicBezier(0.32, 0.72, 0, 1);

const FEATURES = [
  {
    id: "simple-ingredients",
    title: "Simple Ingredients",
    description:
      "Honest butter, Belgian chocolate, and fresh cream cheese with zero preservatives or shortcuts.",
    image: "/assets/why-sugarmoon/small-batch-cookies.avif",
    alt: "Small-batch chocolate chip and double chocolate cookies",
    maskSvg: "/assets/why-sugarmoon/simple-ingredients-vector.svg",
    layerClass: "z-30 xl:translate-x-10",
    hoverBg: "bg-white-lilac",
    hoverText: "text-primary",
  },
  {
    id: "too-good-to-share",
    title: "Too Good To Share",
    description:
      "100% eggless brownies, brookies, and Korean cream cheese buns baked fresh to order every morning.",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Freshly baked eggless brownies and Korean cream cheese buns",
    maskSvg: "/assets/why-sugarmoon/too-good-to-share-vector.svg",
    layerClass: "z-10 xl:-translate-x-10",
    hoverBg: "bg-plum-violet",
    hoverText: "text-primary",
  },
] as const;

export function WhySugarmoonSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const curvePathRef = useRef<SVGPathElement>(null);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const curvePath = curvePathRef.current;
      if (!section || !curvePath) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReducedMotion) {
        curvePath.setAttribute("d", "M0,0 Q720,0 1440,0 L1440,121 L0,121 Z");
        return;
      }

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const edgeY = { value: 120 };

      gsap.to(edgeY, {
        value: 0,
        ease: EASE_CURVE,
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "top 12%",
          scrub: isTouchDevice ? 0.2 : 0.45,
          onUpdate: () => {
            const y = edgeY.value.toFixed(1);
            curvePath.setAttribute(
              "d",
              `M0,${y} Q720,${(-40 * (edgeY.value / 120)).toFixed(1)} 1440,${y} L1440,121 L0,121 Z`
            );
          },
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="why-sugarmoon"
      ref={sectionRef}
      className="relative z-10 flex min-h-dvh w-full flex-col justify-start text-primary"
    >
      {/* Top curve strip inside WhySugarmoonSection: zero bleed into HeroSection at scrollY=0, flattens to 0 on scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-14 w-full overflow-hidden leading-none sm:h-20 md:h-24 lg:h-28"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <path
            ref={curvePathRef}
            d="M0,120 Q720,-40 1440,120 L1440,121 L0,121 Z"
            fill="var(--yellow-jasmine)"
          />
        </svg>
      </div>

      <div className="flex flex-1 flex-col justify-start bg-secondary pt-8 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pt-10 lg:pt-4 xl:pb-8">
        <div className="site-grid">
        {/* Top Capsule + 2-Line Headline (z-20: above right card, below left card) */}
        <div className="relative z-20 col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
          <span className="mb-12 inline-flex items-center justify-center rounded-full bg-[#FF71DB] px-8 py-2 font-primary text-xl tracking-wide text-white uppercase sm:px-12 sm:py-2.5 sm:text-[28px]">
            Why Sugarmoon?
          </span>

          <h2 className="flex w-full flex-col items-center gap-2 font-primary text-[clamp(2.75rem,9.8vw,9.25rem)] leading-[0.88] tracking-[0.04em] text-ink uppercase sm:gap-3">
            <span className="block sm:whitespace-nowrap">100% Eggless,</span>
            <span className="block sm:whitespace-nowrap">Freshly Baked</span>
          </h2>
        </div>

        {/* Two Vector-Masked Cards: 1-col stacked on Phone & Tablet (< 1280px), 2-col overlapping on Desktop (1280px+) */}
        <div className="col-span-4 -mt-4 grid grid-cols-1 gap-6 md:col-span-8 md:-mt-8 lg:col-span-12 lg:-mt-12 xl:col-span-10 xl:col-start-2 xl:-mt-24 xl:grid-cols-2 xl:gap-0">
          {FEATURES.map((card) => {
            const isExpanded = activeCard === card.id;
            return (
              <div
                key={card.id}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                onMouseEnter={() => setActiveCard(card.id)}
                onMouseLeave={() => setActiveCard(null)}
                onClick={() =>
                  setActiveCard((prev) => (prev === card.id ? null : card.id))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveCard((prev) => (prev === card.id ? null : card.id));
                  }
                }}
                style={{
                  maskImage: `url(${card.maskSvg})`,
                  WebkitMaskImage: `url(${card.maskSvg})`,
                  maskSize: "100% 100%",
                  WebkitMaskSize: "100% 100%",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                  maskPosition: "center",
                  WebkitMaskPosition: "center",
                }}
                className={`group relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden bg-ink/16 sm:max-w-[400px] md:max-w-[460px] xl:mx-0 xl:max-w-[480px] ${card.layerClass}`}
              >
                {/* Resting AVIF Photo Layer */}
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 768px) 90vw, (max-width: 1280px) 45vw, 540px"
                  draggable={false}
                  className="object-cover object-center"
                />

                {/* Resting Scrim: rgba(28, 28, 30, 0.16) */}
                <div
                  className={`absolute inset-0 bg-ink/16 transition-opacity duration-700 ease-in-out ${
                    isExpanded ? "opacity-0" : "opacity-100"
                  }`}
                />

                {/* Full Solid Brand Overlay on Hover/Tap */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    card.hoverBg
                  } ${isExpanded ? "opacity-100" : "opacity-0"}`}
                />

                {/* Centered Title + Description Reveal */}
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-8 text-center sm:px-12">
                  <h3
                    className={`font-primary text-3xl tracking-[0.04em] uppercase transition-colors duration-700 ease-in-out sm:text-4xl ${
                      isExpanded ? card.hoverText : "text-white-lilac"
                    }`}
                  >
                    {card.title}
                  </h3>

                  <div
                    className={`grid transition-[grid-template-rows,opacity,margin] duration-700 ease-in-out ${
                      isExpanded
                        ? "mt-3 grid-rows-[1fr] opacity-100"
                        : "mt-0 grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`max-w-[26ch] font-secondary text-sm leading-relaxed sm:text-base ${card.hoverText}`}
                      >
                        {card.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
}
