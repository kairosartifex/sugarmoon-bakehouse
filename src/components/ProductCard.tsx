"use client";

import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import type { MenuItem } from "@/data/menu";
import { Button } from "./Button";
import { SolidBagIcon } from "./Navbar";

interface ProductCardProps {
  item: MenuItem;
  isActive: boolean;
  qty: number;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onToggleActive: () => void;
  onUpdateQty: (delta: number) => void;
  animationAttr?: "data-club-card" | "data-menu-card";
}

export function ProductCard({
  item,
  isActive,
  qty,
  onHoverStart,
  onHoverEnd,
  onToggleActive,
  onUpdateQty,
  animationAttr,
}: ProductCardProps) {
  const dataAttr =
    animationAttr === "data-club-card"
      ? { "data-club-card": true }
      : animationAttr === "data-menu-card"
      ? { "data-menu-card": true }
      : {};

  const imageFitClass = item.isPhotoFill
    ? "object-cover object-center rounded-xl"
    : "object-contain object-center p-5 sm:p-6";

  return (
    <article
      {...dataAttr}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onToggleActive}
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
            aria-label={`Add ${item.name} to bag`}
            onClick={(e) => {
              e.stopPropagation();
              onUpdateQty(1);
            }}
            className="border border-primary/50"
          >
            <SolidBagIcon className="h-5 w-5 text-primary sm:h-6 sm:w-6" />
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
            aria-label={`Decrease ${item.name} quantity`}
            onClick={() => onUpdateQty(-1)}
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
            aria-label={`Increase ${item.name} quantity`}
            onClick={() => onUpdateQty(1)}
            className="h-10 w-10 sm:h-11 sm:w-11"
          >
            <Plus className="h-4 w-4 stroke-[2.75] text-primary" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Product Photo Crossfade */}
      <div className="relative my-3 aspect-[4/3.2] w-full overflow-hidden rounded-xl">
        <Image
          src={item.image}
          alt={item.alt}
          fill
          sizes="(max-width: 768px) 82vw, (max-width: 1280px) 42vw, 24vw"
          draggable={false}
          className={`${imageFitClass} transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] select-none ${
            item.hoverImage
              ? isActive
                ? "scale-95 opacity-0"
                : "scale-100 opacity-100"
              : isActive
              ? "scale-105 opacity-100"
              : "scale-100 opacity-100"
          }`}
        />
        {item.hoverImage ? (
          <Image
            src={item.hoverImage}
            alt={item.hoverAlt ?? item.alt}
            fill
            sizes="(max-width: 768px) 82vw, (max-width: 1280px) 42vw, 24vw"
            draggable={false}
            className={`${imageFitClass} transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] select-none ${
              isActive ? "scale-105 opacity-100" : "scale-95 opacity-0"
            }`}
          />
        ) : null}
      </div>

      {/* Card Footer: Title, Price & Subtitle */}
      <div className="border-t border-primary/30 pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-primary text-2xl leading-tight tracking-wide text-primary uppercase sm:text-[28px]">
            {item.name}
          </h3>
          <span className="shrink-0 whitespace-nowrap font-secondary text-lg font-medium tracking-normal text-primary sm:text-xl">
            {item.price}
          </span>
        </div>
        <p className="mt-0.5 font-secondary text-xs text-primary/75 sm:text-sm">
          {item.subtitle}
        </p>
      </div>
    </article>
  );
}
