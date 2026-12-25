"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface WavePoint {
  x: number;
  y: number;
}

const BASE_ORGANIC_POINTS: WavePoint[] = [
  { x: 0, y: 78 },
  { x: 140, y: 18 }, // big tall crest
  { x: 310, y: 112 }, // medium trough
  { x: 440, y: 52 }, // small ripple crest
  { x: 590, y: 142 }, // deep wide trough
  { x: 790, y: 24 }, // broad sweeping crest
  { x: 960, y: 96 }, // shallow small trough
  { x: 1080, y: 38 }, // medium-tall crest
  { x: 1260, y: 134 }, // deep trough
];

function buildOrganicWavePath(
  points: WavePoint[],
  periodWidth = 1440,
  height = 160,
  invert = false
) {
  const n = points.length;
  const mapped = points.map((p) => ({
    x: p.x,
    y: invert ? height - p.y : p.y,
  }));

  // Repeat pattern twice (0..2880) for seamless scroll scrubbing
  const extended: WavePoint[] = [];
  for (let rep = 0; rep < 2; rep++) {
    for (let i = 0; i < n; i++) {
      extended.push({
        x: mapped[i].x + rep * periodWidth,
        y: mapped[i].y,
      });
    }
  }
  extended.push({ x: periodWidth * 2, y: mapped[0].y });

  const totalPts = extended.length;
  const clampY = (y: number) => Math.max(2, Math.min(height - 2, y));

  const getTangent = (idx: number) => {
    const prev = idx === 0
      ? { x: mapped[n - 1].x - periodWidth, y: mapped[n - 1].y }
      : extended[idx - 1];
    const next = idx === totalPts - 1
      ? { x: periodWidth * 2 + mapped[1].x, y: mapped[1].y }
      : extended[idx + 1];
    return {
      x: (next.x - prev.x) / 6,
      y: (next.y - prev.y) / 6,
    };
  };

  const segments: string[] = [`M${extended[0].x},${extended[0].y}`];
  for (let i = 0; i < totalPts - 1; i++) {
    const p0 = extended[i];
    const p1 = extended[i + 1];
    const t0 = getTangent(i);
    const t1 = getTangent(i + 1);
    const c1x = (p0.x + t0.x).toFixed(1);
    const c1y = clampY(p0.y + t0.y).toFixed(1);
    const c2x = (p1.x - t1.x).toFixed(1);
    const c2y = clampY(p1.y - t1.y).toFixed(1);
    segments.push(`C${c1x},${c1y} ${c2x},${c2y} ${p1.x},${p1.y}`);
  }

  segments.push(`L${periodWidth * 2},${height + 2} L0,${height + 2} Z`);
  return segments.join(" ");
}

const TOP_WAVE_PATH = buildOrganicWavePath(BASE_ORGANIC_POINTS, 1440, 160, false);
const BOTTOM_WAVE_PATH = buildOrganicWavePath(BASE_ORGANIC_POINTS, 1440, 160, true);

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

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const waveScrub = isTouchDevice ? true : 0.6;

      if (!isTouchDevice) {
        const rows = gsap.utils.toArray<HTMLElement>("[data-stack-row]", section);
        rows.forEach((row, index) => {
          const dir = index % 2 === 0 ? -1 : 1;
          gsap.fromTo(
            row,
            { xPercent: dir * -4 },
            {
              xPercent: dir * 4,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );
        });

        if (mascotRef.current) {
          gsap.fromTo(
            mascotRef.current,
            { y: 28, scale: 0.96 },
            {
              y: -18,
              scale: 1,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );
        }
      }

      if (topWaveRef.current) {
        gsap.fromTo(
          topWaveRef.current,
          { xPercent: 0 },
          {
            xPercent: -25,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: waveScrub,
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
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: waveScrub,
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
      className="relative flex min-h-svh w-full flex-col justify-between overflow-x-clip bg-surface text-primary"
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
              className="h-auto w-full select-none"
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
