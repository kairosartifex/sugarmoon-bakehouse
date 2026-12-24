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
const COLOR_2 = "oklch(91.20% 0.1423 95.39)"; // Yellow Jasmine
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
  const layer1Ref = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);
  const pendingPathRef = useRef<string | null>(null);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialPlayedRef = useRef(false);

  const getMaxRadius = () =>
    Math.ceil(Math.hypot(window.innerWidth, window.innerHeight)) * 1.2;

  const playReveal = useCallback(() => {
    const panel = panelRef.current;
    const l1 = layer1Ref.current;
    const l2 = layer2Ref.current;
    if (!panel || !l1 || !l2) return;

    const maxRadius = getMaxRadius();

    gsap.set(l1, {
      clipPath: `circle(${maxRadius}px at 50% 0px)`,
      WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
    });
    gsap.set(l2, {
      clipPath: `circle(${maxRadius}px at 50% 0px)`,
      WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
    });

    const holeObj = { value: 0 };
    gsap.to(holeObj, {
      value: maxRadius,
      duration: 0.72,
      ease: "power3.inOut",
      onUpdate: () => {
        const maskStr = `radial-gradient(circle at 50% 0px, transparent ${holeObj.value}px, #000 ${holeObj.value + 1}px)`;
        panel.style.maskImage = maskStr;
        panel.style.webkitMaskImage = maskStr;
      },
      onComplete: () => {
        setOverlayActive(false);
        setIsTransitioning(false);
        setPendingPath(null);
        pendingPathRef.current = null;
      },
    });
  }, []);

  // Initial load ripple reveal
  useGSAP(
    () => {
      if (!mounted || initialPlayedRef.current) return;
      initialPlayedRef.current = true;

      const panel = panelRef.current;
      const l1 = layer1Ref.current;
      const l2 = layer2Ref.current;
      if (!panel || !l1 || !l2) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        setOverlayActive(false);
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

      const tl = gsap.timeline({
        onComplete: () => {
          setOverlayActive(false);
        },
      });

      tl.to(
        l2,
        {
          clipPath: `circle(${maxRadius}px at 50% 0px)`,
          WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
          duration: 0.85,
          ease: "power3.inOut",
        },
        0.05
      );

      const holeObj = { value: 0 };
      tl.to(
        holeObj,
        {
          value: maxRadius,
          duration: 0.85,
          ease: "power3.inOut",
          onUpdate: () => {
            const maskStr = `radial-gradient(circle at 50% 0px, transparent ${holeObj.value}px, #000 ${holeObj.value + 1}px)`;
            panel.style.maskImage = maskStr;
            panel.style.webkitMaskImage = maskStr;
          },
        },
        "-=0.58"
      );
    },
    { scope: overlayRef, dependencies: [mounted] }
  );

  // Trigger reveal once Next.js finishes swapping to pendingPathRef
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
          const l1 = layer1Ref.current;
          const l2 = layer2Ref.current;
          if (!panel || !l1 || !l2) {
            router.push(href);
            return;
          }

          const maxRadius = getMaxRadius();
          panel.style.maskImage = "none";
          panel.style.webkitMaskImage = "none";

          gsap.set([l1, l2], {
            clipPath: "circle(0px at 50% 0px)",
            WebkitClipPath: "circle(0px at 50% 0px)",
          });

          const coverTl = gsap.timeline({
            onComplete: () => {
              router.push(href);
            },
          });

          coverTl
            .to(l1, {
              clipPath: `circle(${maxRadius}px at 50% 0px)`,
              WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
              duration: 0.55,
              ease: "power3.inOut",
            })
            .to(
              l2,
              {
                clipPath: `circle(${maxRadius}px at 50% 0px)`,
                WebkitClipPath: `circle(${maxRadius}px at 50% 0px)`,
                duration: 0.55,
                ease: "power3.inOut",
              },
              "-=0.35"
            );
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
