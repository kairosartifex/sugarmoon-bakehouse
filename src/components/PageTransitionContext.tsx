"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { EASE_SMOOTH } from "@/lib/ease";

gsap.registerPlugin(useGSAP);

interface NavigateOptions {
  delayMs?: number;
}

interface PageTransitionContextValue {
  navigate: (href: string, options?: NavigateOptions) => void;
  prefetch: (href: string) => void;
  isTransitioning: boolean;
  pendingPath: string | null;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(
  null
);

export function usePageTransition() {
  const ctx = useContext(PageTransitionContext);
  if (!ctx) {
    throw new Error(
      "usePageTransition must be used within a PageTransitionProvider"
    );
  }
  return ctx;
}

const emptySubscribe = () => () => {};

export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [overlayActive, setOverlayActive] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const curveRef = useRef<SVGSVGElement>(null);
  const pendingPathRef = useRef<string | null>(null);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialPlayedRef = useRef(false);

  const playReveal = useCallback(() => {
    const panel = panelRef.current;
    const curve = curveRef.current;
    if (!panel) return;

    gsap.killTweensOf(panel);
    if (curve) gsap.killTweensOf(curve);

    if (curve) {
      gsap.to(curve, {
        scaleY: 1,
        duration: 0.5,
        ease: EASE_SMOOTH,
        force3D: true,
      });
    }

    gsap.to(panel, {
      yPercent: -120,
      duration: 0.68,
      ease: EASE_SMOOTH,
      force3D: true,
      onComplete: () => {
        setOverlayActive(false);
        setIsTransitioning(false);
        setPendingPath(null);
        pendingPathRef.current = null;
      },
    });
  }, []);

  // Initial load curtain reveal (slides up with bottom curve)
  useGSAP(
    () => {
      if (!mounted || initialPlayedRef.current) return;
      initialPlayedRef.current = true;

      const panel = panelRef.current;
      const curve = curveRef.current;
      if (!panel) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        setOverlayActive(false);
        return;
      }

      gsap.set(panel, { yPercent: 0 });
      if (curve) gsap.set(curve, { scaleY: 0 });

      if (curve) {
        gsap.to(curve, {
          scaleY: 1,
          duration: 0.55,
          delay: 0.08,
          ease: EASE_SMOOTH,
          force3D: true,
        });
      }

      gsap.to(panel, {
        yPercent: -120,
        duration: 0.72,
        delay: 0.08,
        ease: EASE_SMOOTH,
        force3D: true,
        onComplete: () => {
          setOverlayActive(false);
        },
      });
    },
    { scope: overlayRef, dependencies: [mounted] }
  );

  // Reveal new page once Next.js finishes swapping to pendingPathRef
  useEffect(() => {
    if (pendingPathRef.current && pathname === pendingPathRef.current) {
      const frame = requestAnimationFrame(() => {
        playReveal();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [pathname, playReveal]);

  useEffect(() => {
    return () => {
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
    };
  }, []);

  const prefetch = useCallback(
    (href: string) => {
      if (href.startsWith("/")) {
        router.prefetch(href);
      }
    },
    [router]
  );

  const navigate = useCallback(
    (href: string, options?: NavigateOptions) => {
      if (href === pathname || isTransitioning) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        router.push(href);
        return;
      }

      router.prefetch(href);
      setIsTransitioning(true);
      setPendingPath(href);

      const delayMs = options?.delayMs ?? 150;
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);

      delayTimerRef.current = setTimeout(() => {
        setOverlayActive(true);
        pendingPathRef.current = href;

        requestAnimationFrame(() => {
          const panel = panelRef.current;
          const curve = curveRef.current;
          if (!panel) {
            router.push(href);
            return;
          }

          gsap.killTweensOf(panel);
          if (curve) gsap.killTweensOf(curve);

          gsap.set(panel, { yPercent: -120 });
          if (curve) gsap.set(curve, { scaleY: 1 });

          if (curve) {
            gsap.to(curve, {
              scaleY: 0,
              duration: 0.52,
              ease: EASE_SMOOTH,
              force3D: true,
            });
          }

          gsap.to(panel, {
            yPercent: 0,
            duration: 0.55,
            ease: EASE_SMOOTH,
            force3D: true,
            onComplete: () => {
              router.push(href);
            },
          });
        });
      }, delayMs);
    },
    [isTransitioning, pathname, router]
  );

  return (
    <PageTransitionContext.Provider
      value={{ navigate, prefetch, isTransitioning, pendingPath }}
    >
      {children}
      {mounted &&
        overlayActive &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={overlayRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[999999]"
          >
            <div
              ref={panelRef}
              className="relative h-full w-full bg-primary will-change-transform"
            >
              <div className="pointer-events-none absolute inset-x-0 -bottom-14 h-14 overflow-hidden leading-none sm:-bottom-20 sm:h-20 md:-bottom-24 md:h-24 lg:-bottom-28 lg:h-28">
                <svg
                  ref={curveRef}
                  viewBox="0 0 1440 120"
                  preserveAspectRatio="none"
                  className="block h-full w-full origin-top will-change-transform"
                >
                  <path
                    d="M0,0 Q720,160 1440,0 L1440,-1 L0,-1 Z"
                    fill="var(--grape-violet)"
                  />
                </svg>
              </div>
            </div>
          </div>,
          document.body
        )}
    </PageTransitionContext.Provider>
  );
}
