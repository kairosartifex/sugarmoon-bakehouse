"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { animateButtonRelease, animateButtonSquash } from "@/lib/buttonMotion";

type CursorKind = "default" | "pointer" | "grab" | "grabbing";

const CURSOR_CONFIG: Record<
  CursorKind,
  { src: string; width: number; height: number; offsetX: number; offsetY: number }
> = {
  default: {
    src: "/assets/custom_cursor/cursor.svg",
    width: 26,
    height: 32,
    offsetX: -1,
    offsetY: -1,
  },
  pointer: {
    src: "/assets/custom_cursor/pointer.svg",
    width: 28,
    height: 32,
    offsetX: -12,
    offsetY: -2,
  },
  grab: {
    src: "/assets/custom_cursor/grab.svg",
    width: 28,
    height: 32,
    offsetX: -14,
    offsetY: -14,
  },
  grabbing: {
    src: "/assets/custom_cursor/grabbing.svg",
    width: 28,
    height: 32,
    offsetX: -14,
    offsetY: -14,
  },
};

function resolveCursorKind(target: EventTarget | null, isPressed: boolean): CursorKind {
  if (!(target instanceof Element)) return "default";
  const grabEl = target.closest(".cursor-grab, .cursor-grabbing");
  if (grabEl) return isPressed ? "grabbing" : "grab";
  const interactive = target.closest(
    'a, button:not(:disabled), [role="button"]:not([aria-disabled="true"]), summary, label[for], select:not(:disabled), input[type="checkbox"]:not(:disabled), input[type="radio"]:not(:disabled), input[type="submit"]:not(:disabled), .cursor-pointer'
  );
  if (interactive) return "pointer";
  return "default";
}

export function CustomCursor() {
  const [kind, setKind] = useState<CursorKind>("default");
  const [visible, setVisible] = useState(false);

  const cursorRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const lastXRef = useRef<number | null>(null);
  const isPressedRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    const pointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const isAllowed = () => pointerQuery.matches && !motionQuery.matches;
    if (!isAllowed()) return;

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    // Creamy, icing-smooth damped tracking
    const xTo = gsap.quickTo(cursorEl, "x", { duration: 0.26, ease: "power3.out" });
    const yTo = gsap.quickTo(cursorEl, "y", { duration: 0.26, ease: "power3.out" });
    const rotTo = gsap.quickTo(cursorEl, "rotation", { duration: 0.35, ease: "power3.out" });

    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const hideCursor = () => {
      visibleRef.current = false;
      setVisible(false);
      lastXRef.current = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !isAllowed()) {
        if (visibleRef.current) hideCursor();
        return;
      }

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
        gsap.set(cursorEl, { x: e.clientX, y: e.clientY });
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }

      if (lastXRef.current !== null) {
        const dx = e.clientX - lastXRef.current;
        const lean = gsap.utils.clamp(-8, 8, dx * 0.35);
        rotTo(lean);
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = setTimeout(() => rotTo(0), 90);
      }
      lastXRef.current = e.clientX;

      setKind(resolveCursorKind(e.target, isPressedRef.current));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !isAllowed()) {
        if (visibleRef.current) hideCursor();
        return;
      }
      isPressedRef.current = true;
      setKind(resolveCursorKind(e.target, true));
      animateButtonSquash(imgRef.current);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !isAllowed()) return;
      isPressedRef.current = false;
      setKind(resolveCursorKind(e.target, false));
      animateButtonRelease(imgRef.current);
    };

    const onMediaChange = () => {
      if (!isAllowed()) hideCursor();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("touchstart", hideCursor, { passive: true });
    document.documentElement.addEventListener("mouseleave", hideCursor);
    pointerQuery.addEventListener("change", onMediaChange);
    motionQuery.addEventListener("change", onMediaChange);

    return () => {
      if (settleTimer) clearTimeout(settleTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("touchstart", hideCursor);
      document.documentElement.removeEventListener("mouseleave", hideCursor);
      pointerQuery.removeEventListener("change", onMediaChange);
      motionQuery.removeEventListener("change", onMediaChange);
    };
  }, []);

  const cfg = CURSOR_CONFIG[kind];

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[999998] transition-opacity duration-150 will-change-transform"
      style={{
        opacity: visible ? 1 : 0,
      }}
    >
      <div style={{ transform: `translate(${cfg.offsetX}px, ${cfg.offsetY}px)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={cfg.src}
          alt=""
          width={cfg.width}
          height={cfg.height}
          draggable={false}
        />
      </div>
    </div>
  );
}
