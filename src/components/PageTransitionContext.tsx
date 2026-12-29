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
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialPlayedRef = useRef(false);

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
            duration: 1.25,
            ease: EASE_SMOOTH,
          },
          0.12
        );

        const holeObj = { value: 0 };
        tl.to(
          holeObj,
          {
            value: maxRadius,
            duration: 1.25,
            ease: EASE_SMOOTH,
            onUpdate: () => {
              const maskStr = `radial-gradient(circle at 50% 0px, transparent ${holeObj.value}px, #000 ${holeObj.value + 1}px)`;
              panel.style.maskImage = maskStr;
              panel.style.webkitMaskImage = maskStr;
            },
          },
          "-=0.82"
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
      if (href === pathname) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        router.push(href);
        return;
      }

      router.prefetch(href);
      setPendingNav({ from: pathname, target: href });

      const delayMs = options?.delayMs ?? 150;
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);

      delayTimerRef.current = setTimeout(() => {
        router.push(href);
      }, delayMs);
    },
    [pathname, router]
  );

  return (
    <PageTransitionContext.Provider
      value={{ navigate, prefetch, isTransitioning: false, pendingPath }}
    >
      {children}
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
