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

const COLOR_1 = "oklch(29.76% 0.1063 308.03)"; // Grape Violet
const COLOR_2 = "oklch(91.60% 0.1793 100.29)"; // Yellow Jasmine (#FFE533)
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

  const [preloaderActive, setPreloaderActive] = useState(true);
  const [routeTransitionActive, setRouteTransitionActive] = useState(false);
  const [pendingNav, setPendingNav] = useState<{
    from: string;
    target: string;
  } | null>(null);

  const pendingPath =
    pendingNav && pendingNav.from === pathname ? pendingNav.target : null;

  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const layer1Ref = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);

  const curtainRef = useRef<HTMLDivElement>(null);
  const topCurveRef = useRef<SVGSVGElement>(null);
  const bottomCurveRef = useRef<SVGSVGElement>(null);

  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialPlayedRef = useRef(false);
  const phaseRef = useRef<"idle" | "covering" | "waiting" | "revealing">("idle");
  const targetPathRef = useRef<string | null>(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const getMaxRadius = () =>
    Math.ceil(Math.hypot(window.innerWidth, window.innerHeight)) * 1.2;

  // Initial load 2-color circle-ripple preloader: wait for page + fonts load, then reveal slowly with cubic-bezier(0.32, 0.72, 0, 1)
  useGSAP(
    () => {
      if (!mounted || initialPlayedRef.current) return;

      const panel = panelRef.current;
      const l1 = layer1Ref.current;
      const l2 = layer2Ref.current;
      if (!panel || !l1 || !l2) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        initialPlayedRef.current = true;
        setPreloaderActive(false);
        return;
      }

      const maxRadius = getMaxRadius();

      gsap.set(l1, {
        clipPath: `circle(${maxRadius}px at 50% 0px)`,
        WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
      });
      gsap.set(l2, {
        clipPath: "circle(0px at 50% 0px)",
        WebkitClipPath: "circle(0px at 50% 0px)",
      });

      const initialMask =
        "radial-gradient(circle at 50% 0px, transparent 0px, #000 1px)";
      panel.style.maskImage = initialMask;
      panel.style.webkitMaskImage = initialMask;

      let cancelled = false;

      const startReveal = () => {
        if (cancelled || initialPlayedRef.current) return;
        initialPlayedRef.current = true;

        const tl = gsap.timeline({
          onComplete: () => {
            setPreloaderActive(false);
          },
        });

        tl.to(
          l2,
          {
            clipPath: `circle(${maxRadius}px at 50% 0px)`,
            WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
            duration: 1.4,
            ease: EASE_SMOOTH,
          },
          0.12
        );

        const holeObj = { value: 0 };
        tl.to(
          holeObj,
          {
            value: maxRadius,
            duration: 1.4,
            ease: EASE_SMOOTH,
            onUpdate: () => {
              const maskStr = `radial-gradient(circle at 50% 0px, transparent ${holeObj.value}px, #000 ${holeObj.value + 1}px)`;
              panel.style.maskImage = maskStr;
              panel.style.webkitMaskImage = maskStr;
            },
          },
          "-=0.9"
        );
      };

      const waitForLoad = async () => {
        if (document.readyState !== "complete") {
          await new Promise<void>((resolve) => {
            const onLoad = () => {
              window.removeEventListener("load", onLoad);
              resolve();
            };
            window.addEventListener("load", onLoad, { once: true });
          });
        }
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
        requestAnimationFrame(() => startReveal());
      };

      const safetyTimer = window.setTimeout(startReveal, 3000);
      void waitForLoad().finally(() => window.clearTimeout(safetyTimer));

      return () => {
        cancelled = true;
        window.clearTimeout(safetyTimer);
      };
    },
    { scope: overlayRef, dependencies: [mounted] }
  );

  const playReveal = useCallback(() => {
    const curtain = curtainRef.current;
    const topCurve = topCurveRef.current;
    const bottomCurve = bottomCurveRef.current;

    if (!curtain) {
      phaseRef.current = "idle";
      targetPathRef.current = null;
      setRouteTransitionActive(false);
      setPendingNav(null);
      return;
    }

    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }

    phaseRef.current = "revealing";
    gsap.killTweensOf(curtain);
    if (topCurve) gsap.killTweensOf(topCurve);
    if (bottomCurve) gsap.killTweensOf(bottomCurve);

    if (topCurve) gsap.set(topCurve, { scaleY: 0 });
    if (bottomCurve) {
      gsap.fromTo(
        bottomCurve,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.85,
          ease: EASE_SMOOTH,
          force3D: true,
        }
      );
    }

    gsap.to(curtain, {
      yPercent: -120,
      duration: 1.15,
      ease: EASE_SMOOTH,
      force3D: true,
      onComplete: () => {
        phaseRef.current = "idle";
        targetPathRef.current = null;
        setRouteTransitionActive(false);
        setPendingNav(null);
      },
    });
  }, []);

  // Once the new route has rendered in the background, wait for fonts + paint, then slowly reveal
  useEffect(() => {
    if (phaseRef.current !== "waiting") return;
    if (targetPathRef.current && pathname !== targetPathRef.current) return;

    let cancelled = false;

    const settleAndReveal = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (cancelled) return;
          window.setTimeout(() => {
            if (!cancelled && phaseRef.current === "waiting") {
              playReveal();
            }
          }, 120);
        });
      });
    };

    void settleAndReveal();

    return () => {
      cancelled = true;
    };
  }, [pathname, playReveal]);

  useEffect(() => {
    return () => {
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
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
      if (href === pathname || phaseRef.current !== "idle") return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        router.push(href);
        return;
      }

      const curtain = curtainRef.current;
      const topCurve = topCurveRef.current;
      const bottomCurve = bottomCurveRef.current;

      router.prefetch(href);
      setPendingNav({ from: pathname, target: href });

      if (!curtain) {
        router.push(href);
        return;
      }

      phaseRef.current = "covering";
      targetPathRef.current = href.split("?")[0].split("#")[0] || "/";
      setRouteTransitionActive(true);

      const startDelaySec = (options?.delayMs ?? 0) / 1000;

      gsap.killTweensOf(curtain);
      if (topCurve) gsap.killTweensOf(topCurve);
      if (bottomCurve) gsap.killTweensOf(bottomCurve);

      gsap.set(curtain, { yPercent: 120, autoAlpha: 1 });
      if (topCurve) gsap.set(topCurve, { scaleY: 1 });
      if (bottomCurve) gsap.set(bottomCurve, { scaleY: 0 });

      if (topCurve) {
        gsap.to(topCurve, {
          scaleY: 0,
          duration: 0.9,
          delay: startDelaySec,
          ease: EASE_SMOOTH,
          force3D: true,
        });
      }

      gsap.to(curtain, {
        yPercent: 0,
        duration: 0.9,
        delay: startDelaySec,
        ease: EASE_SMOOTH,
        force3D: true,
        onComplete: () => {
          phaseRef.current = "waiting";
          router.push(href);

          if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
          safetyTimerRef.current = setTimeout(() => {
            if (phaseRef.current === "waiting") {
              playReveal();
            }
          }, 2600);
        },
      });
    },
    [pathname, playReveal, router]
  );

  return (
    <PageTransitionContext.Provider
      value={{
        navigate,
        prefetch,
        isTransitioning: routeTransitionActive,
        pendingPath,
      }}
    >
      {children}

      {/* Route Page Transition Curtain (Grape Violet with morphing curves) */}
      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={curtainRef}
            aria-hidden="true"
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100vh",
              zIndex: 999990,
              backgroundColor: COLOR_1,
              pointerEvents: routeTransitionActive ? "auto" : "none",
              visibility: routeTransitionActive ? "visible" : "hidden",
              transform: "translate3d(0, 120%, 0)",
              willChange: "transform",
            }}
          >
            {/* Top sweeping curve while sliding up to cover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-14 h-14 overflow-hidden leading-none sm:-top-20 sm:h-20 md:-top-24 md:h-24 lg:-top-28 lg:h-28"
            >
              <svg
                ref={topCurveRef}
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                className="block h-full w-full origin-bottom will-change-transform"
              >
                <path
                  d="M0,120 Q720,-40 1440,120 L1440,121 L0,121 Z"
                  fill="var(--grape-violet)"
                />
              </svg>
            </div>

            {/* Bottom sweeping curve while sliding up to reveal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -bottom-14 h-14 overflow-hidden leading-none sm:-bottom-20 sm:h-20 md:-bottom-24 md:h-24 lg:-bottom-28 lg:h-28"
            >
              <svg
                ref={bottomCurveRef}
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
          </div>,
          document.body
        )}

      {/* Initial Load 2-Color Circle-Ripple Preloader */}
      {mounted &&
        preloaderActive &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={overlayRef}
            aria-hidden="true"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              zIndex: 999999,
              pointerEvents: "none",
              backgroundColor: "transparent",
              overflow: "hidden",
            }}
          >
            <div
              ref={panelRef}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                willChange: "mask-image, -webkit-mask-image",
              }}
            >
              <div
                ref={layer1Ref}
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: COLOR_1,
                  willChange: "clip-path, -webkit-clip-path",
                }}
              />
              <div
                ref={layer2Ref}
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: COLOR_2,
                  clipPath: "circle(0px at 50% 0px)",
                  WebkitClipPath: "circle(0px at 50% 0px)",
                  willChange: "clip-path, -webkit-clip-path",
                }}
              />
            </div>
          </div>,
          document.body
        )}
    </PageTransitionContext.Provider>
  );
}
