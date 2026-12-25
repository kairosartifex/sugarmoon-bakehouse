"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function buildPeriodicWavePath(periods: number, totalWidth = 2880, height = 160, invert = false) {
  const halfStep = totalWidth / (periods * 2);
  const midY = height / 2;
  const segments: string[] = [`M0,${midY}`];

  for (let i = 0; i < periods * 2; i++) {
    const x1 = i * halfStep;
    const x2 = (i + 1) * halfStep;
    const isCrest = invert ? i % 2 === 1 : i % 2 === 0;
    const ctrlY = isCrest ? 4 : height - 4;
    segments.push(
      `C${x1 + halfStep * 0.28},${ctrlY} ${x2 - halfStep * 0.28},${ctrlY} ${x2},${midY}`
    );
  }

  segments.push(`L${totalWidth},${height + 2} L0,${height + 2} Z`);
  return segments.join(" ");
}

const TOP_WAVE_PATH = buildPeriodicWavePath(8);
const BOTTOM_WAVE_PATH = buildPeriodicWavePath(8, 2880, 160, true);

const MARQUEE_ROWS = [
  {
    text: "100% EGGLESS • SMALL BATCH • BAKED FRESH DAILY • 100% EGGLESS • SMALL BATCH •",
    tone: "text-primary",
  },
  {
    text: "CHUNKY COOKIES • FUDGY BROWNIES • NUTELLA BROOKIES • CHUNKY COOKIES •",
    tone: "text-border",
  },
  {
    text: "KOREAN CREAM CHEESE BUNS • TOO GOOD TO SHARE • KOREAN CREAM CHEESE BUNS •",
    tone: "text-primary",
  },
  {
    text: "WARM & GOOEY • HANDCRAFTED IN MUMBAI • SUGARMOON BAKEHOUSE • WARM & GOOEY •",
    tone: "text-border",
  },
] as const;

export function BakedStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const topWaveRef = useRef<SVGSVGElement>(null);
  const bottomWaveRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      const rows = gsap.utils.toArray<HTMLElement>("[data-stack-row]", section);
      rows.forEach((row, index) => {
        const dir = index % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          row,
          { xPercent: dir * -4 },
          {
            xPercent: dir * 4,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      });

      if (topWaveRef.current) {
        gsap.fromTo(
          topWaveRef.current,
          { xPercent: 0 },
          {
            xPercent: -25,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }

      if (bottomWaveRef.current) {
        gsap.fromTo(
          bottomWaveRef.current,
          { xPercent: -25 },
          {
            xPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }

      if (mascotRef.current) {
        gsap.fromTo(
          mascotRef.current,
          { y: 28, scale: 0.96 },
          {
            y: -18,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="baked-stack"
      ref={sectionRef}
      aria-label="Sugarmoon Bakehouse signature cookie, brownie, and brookie stack"
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-surface text-primary"
    >
      {/* Top wave transitioning from WhySugarmoonSection (#FFE533) into light White Lilac (#FAF5FA) */}
      <div className="relative -mt-px w-full overflow-hidden bg-secondary leading-none">
        <svg
          ref={topWaveRef}
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-20 w-[200%] will-change-transform sm:h-28 md:h-32 lg:h-36"
        >
          <path d={TOP_WAVE_PATH} fill="var(--white-lilac)" />
        </svg>
      </div>

      {/* Full-screen centered stage */}
      <div className="relative flex flex-1 w-full items-center justify-center overflow-hidden py-10 sm:py-12 lg:py-14">
        {/* Repeating tilted background typography matching hero / why-sugarmoon scale & spacing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex -rotate-3 scale-110 flex-col justify-center gap-3 sm:gap-4"
        >
          {MARQUEE_ROWS.map((row, i) => (
            <div
              key={i}
              data-stack-row
              className={`font-primary whitespace-nowrap text-center text-[clamp(3.25rem,11vw,9.25rem)] leading-[0.9] tracking-[0.04em] uppercase select-none ${row.tone}`}
            >
              {row.text}
            </div>
          ))}
        </div>

        {/* Centered cookie stack */}
        <div
          ref={mascotRef}
          className="relative z-10 mx-auto flex items-center justify-center px-4"
        >
          <div className="relative w-[240px] sm:w-[290px] md:w-[340px] lg:w-[380px] xl:w-[420px]">
            <Image
              src="/assets/baked-stack/cookie-stack.avif"
              alt="Sugarmoon Bakehouse stacked chocolate chunk, red velvet, Lotus Biscoff, and cookies and cream cookies"
              width={698}
              height={1189}
              sizes="(max-width: 640px) 240px, (max-width: 768px) 290px, (max-width: 1024px) 340px, 420px"
              className="h-auto w-full select-none drop-shadow-[0_24px_32px_rgba(60,25,85,0.24)]"
            />
          </div>
        </div>
      </div>

      {/* Bottom wave transitioning from White Lilac (#FAF5FA) into Grape Violet (#3C1955) */}
      <div className="relative -mb-px w-full overflow-hidden bg-surface leading-none">
        <svg
          ref={bottomWaveRef}
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-20 w-[200%] will-change-transform sm:h-28 md:h-32 lg:h-36"
        >
          <path d={BOTTOM_WAVE_PATH} fill="var(--grape-violet)" />
        </svg>
      </div>
    </section>
  );
}
