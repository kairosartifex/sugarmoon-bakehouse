"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategoryId,
} from "@/data/menu";
import { Button } from "./Button";
import { ProductCard } from "./ProductCard";

gsap.registerPlugin(useGSAP);

type FilterValue = "all" | MenuCategoryId;

export function MenuClient() {
  const containerRef = useRef<HTMLElement>(null);
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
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
      const container = containerRef.current;
      if (!container) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      gsap.fromTo(
        "[data-menu-card]",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform",
        }
      );
    },
    { scope: containerRef, dependencies: [activeFilter] }
  );

  const visibleCategories =
    activeFilter === "all"
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((c) => c.id === activeFilter);

  const totalCount = Object.values(quantities).reduce((sum, n) => sum + n, 0);

  return (
    <main
      ref={containerRef}
      className="min-h-svh w-full overflow-x-clip bg-surface pt-28 pb-36 text-primary sm:pt-32 sm:pb-44"
    >
      <div className="site-grid gap-y-10 sm:gap-y-12">
        {/* Page Heading */}
        <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
          <h1 className="w-full text-center font-primary text-[clamp(4rem,14vw,11.5rem)] leading-[0.86] tracking-[0.02em] text-primary uppercase">
            Our <span className="text-border">Menu</span>
          </h1>
          <p className="mt-4 max-w-xl font-secondary text-sm leading-relaxed text-primary/75 sm:text-base">
            100% eggless, small-batch cookies, brownies, brookies, Korean cream cheese
            buns, and cheesecakes baked fresh to order.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <Button
              type="button"
              size="nav"
              variant={activeFilter === "all" ? "secondary" : "surface"}
              onClick={() => setActiveFilter("all")}
              className={
                activeFilter === "all"
                  ? "border border-primary"
                  : "border border-primary/25"
              }
            >
              All
            </Button>
            {MENU_CATEGORIES.map((category) => {
              const selected = activeFilter === category.id;
              return (
                <Button
                  key={category.id}
                  type="button"
                  size="nav"
                  variant={selected ? "secondary" : "surface"}
                  onClick={() => setActiveFilter(category.id)}
                  className={
                    selected
                      ? "border border-primary"
                      : "border border-primary/25"
                  }
                >
                  {category.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Category Sections */}
        <div className="col-span-4 flex flex-col gap-14 md:col-span-8 lg:col-span-12 sm:gap-16">
          {visibleCategories.map((category) => {
            const items = MENU_ITEMS.filter((i) => i.category === category.id);
            return (
              <section key={category.id} aria-labelledby={`menu-${category.id}`}>
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-primary/20 pb-3 sm:mb-6">
                  <h2
                    id={`menu-${category.id}`}
                    className="font-primary text-4xl tracking-wide text-primary uppercase sm:text-5xl"
                  >
                    {category.label}
                  </h2>
                  {category.note ? (
                    <span className="font-secondary text-xs font-medium text-primary/70 sm:text-sm">
                      {category.note}
                    </span>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 lg:gap-6">
                  {items.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      isActive={hoveredId === item.id}
                      qty={quantities[item.id] ?? 0}
                      onHoverStart={() => setHoveredId(item.id)}
                      onHoverEnd={() => setHoveredId(null)}
                      onToggleActive={() =>
                        setHoveredId((prev) => (prev === item.id ? null : item.id))
                      }
                      onUpdateQty={(delta) => updateQuantity(item.id, delta)}
                      animationAttr="data-menu-card"
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom Bag / Order Action when items are selected */}
        {totalCount > 0 ? (
          <div className="col-span-4 flex justify-center pt-4 md:col-span-8 lg:col-span-12">
            <Button href="/bag" variant="secondary">
              View Bag ({totalCount})
            </Button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
