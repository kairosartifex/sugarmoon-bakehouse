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
  const frameRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const { navigate, prefetch } = usePageTransition();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const scrubAmount = isTouchDevice ? 0.25 : 0.6;

      gsap.fromTo(
        "[data-about-copy]",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        }
      );

      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { clipPath: "inset(10% 0% 0% 0% round 1.5rem)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 1.5rem)",
            ease: "power3.out",
            duration: 0.9,
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              once: true,
            },
          }
        );
      }

      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { yPercent: -5, scale: 1.08 },
          {
            yPercent: 5,
            scale: 1,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubAmount,
            },
          }
        );
      }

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
      className="relative flex min-h-svh w-full items-center overflow-x-clip bg-primary py-16 text-surface sm:py-24 lg:py-28"
    >
      <div className="site-grid items-center gap-y-12 lg:gap-y-0">
        {/* Left: Editorial Copy & Actions */}
        <div className="col-span-4 flex flex-col items-start md:col-span-8 lg:col-span-6 lg:pr-6">
          <h2
            data-about-copy
            className="flex flex-col gap-1 font-primary text-[clamp(3.25rem,8.5vw,7.25rem)] leading-[0.88] tracking-[0.02em] uppercase sm:gap-2"
          >
            <span className="block text-surface">Baked Small,</span>
            <span className="block text-secondary">Eaten Warm</span>
          </h2>

          <div
            data-about-copy
            className="mt-7 flex max-w-[52ch] flex-col gap-4 font-secondary text-base leading-relaxed text-surface/88 sm:mt-8 sm:text-lg"
          >
            <p>
              Sugarmoon Bakehouse started with one rule: 100% eggless bakes that
              never taste like a compromise. Every tray of chunky cookies,
              fudgy brownies, brookies, and Korean cream cheese buns is mixed in
              small batches and baked fresh to order.
            </p>
            <p>
              No warehouse shelves, no shortcuts. Just browned butter, real dark
              chocolate, Biscoff spread, and whipped cream cheese packed warm
              from our kitchen to your table.
            </p>
          </div>

          <div
            data-about-copy
            className="mt-8 flex flex-wrap items-center gap-5 sm:mt-10 sm:gap-7"
          >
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
          <div
            ref={frameRef}
            className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border/25 bg-ink/20"
          >
            <div ref={imageWrapRef} className="relative h-full w-full will-change-transform">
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
