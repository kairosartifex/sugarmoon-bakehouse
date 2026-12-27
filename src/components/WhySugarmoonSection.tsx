"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "./SmoothScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DWELL_MS = 750;

interface FeatureCard {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  maskUrl: string;
  revealBgClass: string;
  layerClass: string;
}

const FEATURES: FeatureCard[] = [
  {
    id: "simple-ingredients",
    title: "Simple Ingredients",
    description:
      "Made fresh to order in small batches with pure butter, Belgian chocolate, and simple kitchen-pantry ingredients. Zero preservatives, zero shortcuts, just honest homemade baking.",
    image: "/assets/why-sugarmoon/small-batch-cookies.avif",
    alt: "Assorted small-batch eggless cookies from Sugarmoon Bakehouse",
    maskUrl: "/assets/why-sugarmoon/simple-ingredients-vector.svg",
    revealBgClass: "bg-white-lilac",
    layerClass: "z-30 xl:justify-self-end xl:translate-x-6",
  },
  {
    id: "too-good-to-share",
    title: "Too Good To Share",
    description:
      "A little something for every sweet craving, from chunky stuffed cookies and cookie tins to fudgy brownies, brookies, creamy cheesecakes, and savory Korean cream cheese buns.",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Eggless brownies, Biscoff cheesecake, and Korean cream cheese buns",
    maskUrl: "/assets/why-sugarmoon/too-good-to-share-vector.svg",
    revealBgClass: "bg-plum-violet",
    layerClass: "z-10 xl:justify-self-start xl:-translate-x-6",
  },
];

export function WhySugarmoonSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const hasSnappedRef = useRef(false);
  const isTouchingRef = useRef(false);
  const touchSettleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dwellTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => {
    return () => {
      if (dwellTimerRef.current) clearTimeout(dwellTimerRef.current);
      if (touchSettleTimerRef.current) clearTimeout(touchSettleTimerRef.current);
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReducedMotion) return;

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

      const startDwell = () => {
        const activeLenis = lenisRef.current;
        if (!activeLenis) return;
        activeLenis.stop();
        if (dwellTimerRef.current) clearTimeout(dwellTimerRef.current);
        dwellTimerRef.current = setTimeout(() => {
          lenisRef.current?.start();
        }, DWELL_MS);
      };

      const executeDesktopSnap = () => {
        if (hasSnappedRef.current) return;
        hasSnappedRef.current = true;

        const activeLenis = lenisRef.current;
        if (activeLenis) {
          activeLenis.scrollTo(section, {
            duration: 0.65,
            lock: true,
            easing: (t) => 1 - Math.pow(1 - t, 4),
            onComplete: startDwell,
          });
        }
      };

      const scheduleTouchSnap = () => {
        if (hasSnappedRef.current || isTouchingRef.current) return;
        if (touchSettleTimerRef.current) {
          clearTimeout(touchSettleTimerRef.current);
        }
        touchSettleTimerRef.current = setTimeout(() => {
          if (hasSnappedRef.current || isTouchingRef.current) return;
          const rect = section.getBoundingClientRect();
          if (rect.top > 4 && rect.top < window.innerHeight * 0.65) {
            hasSnappedRef.current = true;
            window.scrollTo({
              top: window.scrollY + rect.top,
              behavior: "smooth",
            });
          }
        }, 110);
      };

      const onTouchStart = () => {
        isTouchingRef.current = true;
        if (touchSettleTimerRef.current) {
          clearTimeout(touchSettleTimerRef.current);
        }
      };

      const onTouchEnd = () => {
        isTouchingRef.current = false;
        scheduleTouchSnap();
      };

      const onTouchScroll = () => {
        if (!isTouchingRef.current && !hasSnappedRef.current) {
          scheduleTouchSnap();
        }
      };

      if (isTouchDevice) {
        window.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("touchend", onTouchEnd, { passive: true });
        window.addEventListener("touchcancel", onTouchEnd, { passive: true });
        window.addEventListener("scroll", onTouchScroll, { passive: true });
      }

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top 55%",
        end: "bottom top",
        onEnter: () => {
          if (isTouchDevice) {
            scheduleTouchSnap();
          } else {
            executeDesktopSnap();
          }
        },
        onLeaveBack: () => {
          hasSnappedRef.current = false;
        },
      });

      ScrollTrigger.refresh();

      return () => {
        st.kill();
        if (isTouchDevice) {
          window.removeEventListener("touchstart", onTouchStart);
          window.removeEventListener("touchend", onTouchEnd);
          window.removeEventListener("touchcancel", onTouchEnd);
          window.removeEventListener("scroll", onTouchScroll);
        }
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="why-sugarmoon"
      ref={sectionRef}
      className="flex min-h-dvh w-full flex-col justify-start overflow-x-clip bg-secondary pb-[calc(7rem+env(safe-area-inset-bottom))] text-primary xl:pb-8"
    >
      {/* Top sweeping curve transitioning from HeroSection (#D2AAF0) into Yellow Jasmine (#FFE533) */}
      <div className="relative -mt-px w-full bg-plum-violet leading-none">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-14 w-full sm:h-20 md:h-24 lg:h-28"
        >
          <path
            d="M0,120 Q720,-40 1440,120 L1440,121 L0,121 Z"
            fill="var(--yellow-jasmine)"
          />
        </svg>
      </div>

      <div className="site-grid pt-12 sm:pt-14 lg:pt-4">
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
                  maskImage: `url(${card.maskUrl})`,
                  WebkitMaskImage: `url(${card.maskUrl})`,
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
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

                {/* Smooth & Slow Solid Color Reveal Layer */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    card.revealBgClass
                  } ${isExpanded ? "opacity-100" : "opacity-0"}`}
                />

                {/* Resting Title (Centered White Lilac) */}
                <div
                  className={`relative z-10 flex h-full items-center justify-center p-8 text-center text-white-lilac transition-opacity duration-700 ease-in-out sm:p-10 ${
                    isExpanded ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <h3 className="font-primary text-2xl leading-none tracking-[0.04em] uppercase sm:text-3xl lg:text-[36px]">
                    {card.title}
                  </h3>
                </div>

                {/* Expanded Content (Grape Violet over White Lilac / Plum Violet) */}
                <div
                  className={`absolute inset-0 z-20 flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-primary transition-opacity duration-700 ease-in-out sm:gap-4 sm:p-14 ${
                    isExpanded ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <h3 className="font-primary text-2xl leading-none tracking-[0.04em] uppercase sm:text-3xl lg:text-[36px]">
                    {card.title}
                  </h3>
                  <p className="max-w-[26ch] font-secondary text-xs leading-relaxed text-primary sm:max-w-[28ch] sm:text-sm">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
