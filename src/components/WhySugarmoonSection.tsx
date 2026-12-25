"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "./SmoothScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 750ms dwell balances brand retention with the Doherty Threshold (< 1s feel)
const DWELL_MS = 750;

export function WhySugarmoonSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const hasSnappedRef = useRef(false);
  const dwellTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (dwellTimerRef.current) clearTimeout(dwellTimerRef.current);
      document.documentElement.style.overflow = "";
      document.documentElement.style.touchAction = "";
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

      const releaseScroll = () => {
        document.documentElement.style.overflow = "";
        document.documentElement.style.touchAction = "";
        lenis?.start();
      };

      const lockScrollForDwell = () => {
        lenis?.stop();
        document.documentElement.style.overflow = "hidden";
        document.documentElement.style.touchAction = "none";
        if (dwellTimerRef.current) clearTimeout(dwellTimerRef.current);
        dwellTimerRef.current = setTimeout(releaseScroll, DWELL_MS);
      };

      const snapToTop = () => {
        if (hasSnappedRef.current) return;
        hasSnappedRef.current = true;

        if (lenis) {
          lenis.scrollTo(section, {
            duration: 0.55,
            lock: true,
            easing: (t) => 1 - Math.pow(1 - t, 3),
            onComplete: lockScrollForDwell,
          });
        } else {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
          lockScrollForDwell();
        }
      };

      ScrollTrigger.create({
        trigger: section,
        start: "top 50%",
        end: "bottom top",
        onEnter: snapToTop,
        onLeaveBack: () => {
          hasSnappedRef.current = false;
        },
      });
    },
    { scope: sectionRef, dependencies: [lenis] }
  );

  return (
    <section
      id="why-sugarmoon"
      ref={sectionRef}
      className="flex min-h-dvh w-full flex-col justify-start bg-secondary pt-28 pb-28 text-primary sm:pt-32 lg:pt-36 lg:pb-12"
    >
      <div className="site-grid">
        <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
          <span
            style={{
              clipPath:
                "polygon(1.1rem 0%, calc(100% - 1.1rem) 0%, 100% 50%, calc(100% - 1.1rem) 100%, 1.1rem 100%, 0% 50%)",
            }}
            className="mb-4 inline-flex items-center justify-center bg-[#FF71DB] px-8 py-2 font-primary text-xl tracking-wide text-white uppercase sm:mb-6 sm:px-12 sm:py-2.5 sm:text-[28px]"
          >
            Why Sugarmoon?
          </span>

          <h2 className="flex w-full flex-col items-center gap-2 font-primary text-[clamp(2.75rem,9.8vw,9.25rem)] leading-[0.88] tracking-[0.04em] text-ink uppercase sm:gap-3">
            <span className="block sm:whitespace-nowrap">100% Eggless,</span>
            <span className="block sm:whitespace-nowrap">Freshly Baked</span>
          </h2>
        </div>
      </div>
    </section>
  );
}
