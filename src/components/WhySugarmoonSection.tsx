"use client";

import { useState } from "react";
import Image from "next/image";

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
      "Made fresh to order in small batches with pure butter, Belgian chocolate, and simple kitchen-pantry ingredients. Zero preservatives, zero shortcuts—just honest homemade baking.",
    image: "/assets/why-sugarmoon/small-batch-cookies.avif",
    alt: "Assorted small-batch eggless cookies from Sugarmoon Bakehouse",
    maskUrl: "/assets/why-sugarmoon/simple-ingredients-vector.svg",
    revealBgClass: "bg-white-lilac",
    layerClass: "z-30 md:translate-x-5 lg:translate-x-6 xl:translate-x-8",
  },
  {
    id: "too-good-to-share",
    title: "Too Good To Share",
    description:
      "A little something for every sweet craving—from chunky stuffed cookies and cookie tins to fudgy brownies, brookies, creamy cheesecakes, and savory Korean cream cheese buns.",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Eggless brownies, Biscoff cheesecake, and Korean cream cheese buns",
    maskUrl: "/assets/why-sugarmoon/too-good-to-share-vector.svg",
    revealBgClass: "bg-plum-violet",
    layerClass: "z-10 md:-translate-x-5 lg:-translate-x-6 xl:-translate-x-8",
  },
];

export function WhySugarmoonSection() {
  const [activeCard, setActiveCard] = useState<string | null>(null);

  return (
    <section
      id="why-sugarmoon"
      className="flex min-h-dvh w-full flex-col justify-center bg-secondary pt-24 pb-28 text-primary sm:pt-28 md:pb-28 xl:pt-28 xl:pb-12"
    >
      <div className="site-grid">
        {/* Top Diamond Capsule + 2-Line Headline (z-20: above right card, below left card) */}
        <div className="relative z-20 col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
          <span
            style={{
              clipPath:
                "polygon(1.1rem 0%, calc(100% - 1.1rem) 0%, 100% 50%, calc(100% - 1.1rem) 100%, 1.1rem 100%, 0% 50%)",
            }}
            className="mb-4 inline-flex items-center justify-center bg-[#FF71DB] px-8 py-2 font-primary text-xl tracking-wide text-white uppercase sm:mb-5 sm:px-12 sm:py-2.5 sm:text-[28px]"
          >
            Why Sugarmoon?
          </span>

          <h2 className="flex w-full flex-col items-center gap-2 font-primary text-[clamp(3rem,9.8vw,9.25rem)] leading-[0.88] tracking-[0.04em] text-ink uppercase sm:gap-3">
            <span className="block sm:whitespace-nowrap">100% Eggless,</span>
            <span className="block sm:whitespace-nowrap">Freshly Baked</span>
          </h2>
        </div>

        {/* Two Vector-Masked Cards (no wrapper z-index so z-30 > z-20 > z-10 interleaves cleanly) */}
        <div className="col-span-4 -mt-5 grid grid-cols-1 gap-6 md:col-span-8 md:-mt-12 md:grid-cols-2 md:gap-0 lg:col-span-12 lg:-mt-14 xl:col-span-10 xl:col-start-2 xl:-mt-20">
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
                className={`group relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden bg-ink/16 sm:max-w-[400px] md:max-w-[440px] xl:max-w-[540px] ${card.layerClass}`}
              >
                {/* Resting AVIF Photo Layer */}
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 768px) 90vw, (max-width: 1280px) 45vw, 540px"
                  className="object-cover object-center"
                />

                {/* Figma Resting Scrim: rgba(28, 28, 30, 0.16) */}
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
