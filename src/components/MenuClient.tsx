"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MENU_CATEGORIES, MENU_ITEMS, type MenuCategoryId } from "@/data/menu";
import { EASE_SMOOTH } from "@/lib/ease";
import { Button } from "./Button";
import { ProductCard } from "./ProductCard";
import { useLenis } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type FilterValue = "all" | MenuCategoryId;
const ITEMS_PER_PAGE = 8;

export function MenuClient() {
  const containerRef = useRef<HTMLElement>(null);
  const gridTopRef = useRef<HTMLDivElement>(null);
  const isTransitioningRef = useRef(false);
  const lenis = useLenis();
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [currentPage, setCurrentPage] = useState(1);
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

      isTransitioningRef.current = false;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        gsap.set("[data-menu-card]", { opacity: 1, y: 0, scale: 1 });
        return;
      }

      gsap.fromTo(
        "[data-menu-card]",
        { y: 28, scale: 0.97, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.075,
          ease: EASE_SMOOTH,
          force3D: true,
          clearProps: "transform",
        }
      );

      ScrollTrigger.refresh();
    },
    { scope: containerRef, dependencies: [activeFilter, currentPage] }
  );

  const filteredItems =
    activeFilter === "all"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeFilter);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const transitionGrid = (onSwap: () => void, shouldScrollTop: boolean) => {
    const container = containerRef.current;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!container || reducedMotion) {
      onSwap();
      return;
    }

    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    const cards = gsap.utils.toArray<HTMLElement>("[data-menu-card]", container);
    if (cards.length === 0) {
      onSwap();
      return;
    }

    gsap.to(cards, {
      y: -14,
      scale: 0.98,
      opacity: 0,
      duration: 0.24,
      stagger: 0.02,
      ease: EASE_SMOOTH,
      force3D: true,
      onComplete: () => {
        onSwap();
        if (shouldScrollTop && gridTopRef.current) {
          if (lenis) {
            lenis.scrollTo(gridTopRef.current, { offset: -120, duration: 0.65 });
          } else {
            gridTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      },
    });
  };

  const handleFilterChange = (nextFilter: FilterValue) => {
    if (nextFilter === activeFilter) return;
    transitionGrid(() => {
      setActiveFilter(nextFilter);
      setCurrentPage(1);
    }, false);
  };

  const handlePageChange = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page));
    if (next === safePage) return;
    transitionGrid(() => {
      setCurrentPage(next);
    }, true);
  };

  const activeCategory =
    activeFilter === "all"
      ? null
      : MENU_CATEGORIES.find((c) => c.id === activeFilter) ?? null;

  const totalCount = Object.values(quantities).reduce((sum, n) => sum + n, 0);

  return (
    <main
      ref={containerRef}
      className="min-h-svh w-full overflow-x-clip bg-surface pt-28 pb-36 text-primary sm:pt-32 sm:pb-44 xl:pt-36"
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
              onClick={() => handleFilterChange("all")}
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
                  onClick={() => handleFilterChange(category.id)}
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

        {/* Menu Items Grid */}
        <div ref={gridTopRef} className="col-span-4 md:col-span-8 lg:col-span-12">
          {(totalPages > 1 || activeCategory?.note) ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
              {totalPages > 1 ? (
                <nav
                  aria-label="Menu pagination"
                  className="mx-auto flex items-center justify-center gap-2 sm:gap-3"
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="surface"
                    aria-label="Previous page"
                    disabled={safePage === 1}
                    onClick={() => handlePageChange(safePage - 1)}
                    className="border border-primary/25 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <ChevronLeft className="h-5 w-5 text-primary" aria-hidden="true" />
                  </Button>

                  {Array.from({ length: totalPages }, (_, index) => {
                    const page = index + 1;
                    const isCurrent = page === safePage;
                    return (
                      <Button
                        key={page}
                        type="button"
                        size="icon"
                        variant={isCurrent ? "secondary" : "surface"}
                        aria-label={`Page ${page}`}
                        aria-current={isCurrent ? "page" : undefined}
                        onClick={() => handlePageChange(page)}
                        className={`font-primary text-xl ${
                          isCurrent
                            ? "border border-primary"
                            : "border border-primary/25"
                        }`}
                      >
                        {page}
                      </Button>
                    );
                  })}

                  <Button
                    type="button"
                    size="icon"
                    variant="surface"
                    aria-label="Next page"
                    disabled={safePage === totalPages}
                    onClick={() => handlePageChange(safePage + 1)}
                    className="border border-primary/25 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <ChevronRight className="h-5 w-5 text-primary" aria-hidden="true" />
                  </Button>
                </nav>
              ) : null}

              {activeCategory?.note ? (
                <p className="ml-auto font-secondary text-xs font-medium text-primary/70 sm:text-sm">
                  {activeCategory.note}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 lg:gap-6">
            {paginatedItems.map((item) => (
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
