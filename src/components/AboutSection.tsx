"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  animateButtonPress,
  animateButtonRelease,
  animateButtonSquash,
} from "@/lib/buttonMotion";
import { Button } from "./Button";
import { usePageTransition } from "./PageTransitionContext";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const zoomTextRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { navigate, prefetch } = usePageTransition();

  useGSAP(
    () => {
      const section = sectionRef.current;
      const zoomText = zoomTextRef.current;
      const content = contentRef.current;
      if (!section || !zoomText || !content) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        gsap.set(zoomText, { autoAlpha: 0 });
        gsap.set(content, { autoAlpha: 1, scale: 1 });
        return;
      }

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const scrubAmount = isTouchDevice ? 0.25 : 0.55;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: scrubAmount,
        },
      });

      // Phase 1: Giant display typography zooms toward the viewer and clears out
      tl.fromTo(
        zoomText,
        { scale: 1, autoAlpha: 1 },
        {
          scale: 7,
          autoAlpha: 0,
          ease: "power2.in",
          force3D: true,
          duration: 0.58,
        },
        0
      );

      // Phase 2: About story & product photo emerge cleanly from the center
      tl.fromTo(
        content,
        { scale: 0.9, autoAlpha: 0, y: 24 },
        {
          scale: 1,
          autoAlpha: 1,
          y: 0,
          ease: "power2.out",
          force3D: true,
          duration: 0.52,
        },
        0.38
      );

      ScrollTrigger.refresh();
    },
    { scope: sectionRef }
  );

  const handleAboutLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    animateButtonPress(e.currentTarget);
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate("/about", { delayMs: 420 });
    }
  };

  return (
    <section
      id="about-sugarmoon"
      ref={sectionRef}
      aria-label="About Sugarmoon Bakehouse"
      className="relative h-[210svh] w-full overflow-x-clip bg-primary text-surface"
    >
      {/* Sticky viewport stage: zero GSAP pin jitter on mobile/desktop */}
      <div className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden">
        {/* Layer 1: Zooming Typography */}
        <div
          ref={zoomTextRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 text-center will-change-transform"
        >
          <p className="font-primary text-[clamp(3.75rem,13vw,11.5rem)] leading-[0.86] tracking-[0.03em] text-surface uppercase select-none">
            Baked Small,
            <span className="block text-secondary">Eaten Warm</span>
          </p>
        </div>

        {/* Layer 2: Revealed Editorial Story & Photo */}
        <div
          ref={contentRef}
          className="site-grid relative z-10 items-center gap-y-6 pt-8 pb-20 will-change-transform sm:gap-y-10 lg:gap-y-0 xl:py-0"
        >
          {/* Left: Editorial Copy & Actions */}
          <div className="col-span-4 flex flex-col items-start md:col-span-8 lg:col-span-6 lg:pr-6">
            <h2 className="flex flex-col gap-1 font-primary text-[clamp(2.75rem,7.2vw,6.25rem)] leading-[0.88] tracking-[0.02em] uppercase sm:gap-2">
              <span className="block text-surface">Baked Small,</span>
              <span className="block text-secondary">Eaten Warm</span>
            </h2>

            <div className="mt-5 flex max-w-[52ch] flex-col gap-3 font-secondary text-sm leading-relaxed text-surface/88 sm:mt-7 sm:gap-4 sm:text-lg">
              <p>
                Sugarmoon Bakehouse started with one rule: 100% eggless bakes that
                never taste like a compromise. Every tray of chunky cookies,
                fudgy brownies, brookies, and Korean cream cheese buns is mixed in
                small batches and baked fresh to order.
              </p>
              <p className="hidden sm:block">
                No warehouse shelves, no shortcuts. Just browned butter, real dark
                chocolate, Biscoff spread, and whipped cream cheese packed warm
                from our kitchen to your table.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 sm:mt-9 sm:gap-7">
              <Button href="/menu" variant="secondary">
                Explore The Menu
              </Button>

              <Link
                href="/about"
                prefetch={false}
                onMouseEnter={() => prefetch("/about")}
                onTouchStart={() => prefetch("/about")}
                onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                onClick={handleAboutLinkClick}
                className="inline-block py-1 font-primary text-2xl tracking-wide text-surface uppercase underline decoration-secondary/70 underline-offset-4 select-none touch-manipulation transition-opacity hover:opacity-75 sm:text-[28px]"
              >
                Read Our Story
              </Link>
            </div>
          </div>

          {/* Right: Single Real-Product Editorial Moment */}
          <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-3xl border border-border/25 bg-ink/20 sm:aspect-[4/3] lg:aspect-[4/5]">
              <Image
                src="/assets/about/korean-buns-stack.avif"
                alt="Three stacked Sugarmoon Bakehouse Korean cream cheese buns: classic, pesto, and paneer tikka"
                fill
                sizes="(max-width: 768px) 92vw, (max-width: 1024px) 85vw, 40vw"
                draggable={false}
                className="object-cover object-center select-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
