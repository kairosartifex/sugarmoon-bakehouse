"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  animateButtonPress,
  animateButtonRelease,
  animateButtonSquash,
} from "@/lib/buttonMotion";
import { BASE_ORGANIC_POINTS, buildOrganicWavePath } from "@/lib/wavePath";
import { usePageTransition } from "./PageTransitionContext";

const CTA_TOP_WAVE = buildOrganicWavePath(BASE_ORGANIC_POINTS, 1440, 160, true);
const CTA_BOTTOM_WAVE = buildOrganicWavePath(BASE_ORGANIC_POINTS, 1440, 160, false);

function CtaContent({
  size,
  variant,
  children,
}: {
  size: ButtonSize;
  variant: ButtonVariant;
  children: React.ReactNode;
}) {
  if (size !== "md") return <>{children}</>;

  const waveFill =
    variant === "secondary" ? "var(--grape-violet)" : "var(--yellow-jasmine)";
  const hoverTextClass =
    variant === "secondary"
      ? "group-hover/cta:text-white-lilac"
      : "group-hover/cta:text-primary";

  return (
    <>
      {/* Top & bottom opposing organic waves that slide and meet on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        <svg
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 h-[68%] w-[200%] -translate-y-full rotate-180 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform group-hover/cta:-translate-x-1/4 group-hover/cta:translate-y-0"
        >
          <path d={CTA_TOP_WAVE} fill={waveFill} />
        </svg>
        <svg
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 right-0 h-[68%] w-[200%] translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform group-hover/cta:translate-x-1/4 group-hover/cta:translate-y-0"
        >
          <path d={CTA_BOTTOM_WAVE} fill={waveFill} />
        </svg>
      </span>
      <span
        className={`relative z-10 transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${hoverTextClass}`}
      >
        {children}
      </span>
    </>
  );
}

type ButtonVariant = "primary" | "secondary" | "surface" | "plum" | "ghost";
type ButtonSize = "md" | "icon" | "nav" | "mobileNav";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

type LinkButtonProps = BaseProps & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">;

type NativeButtonProps = BaseProps & {
  href?: undefined;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">;

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white-lilac",
  secondary: "bg-secondary text-primary",
  surface: "bg-white-lilac text-primary",
  plum: "bg-plum-violet text-primary",
  ghost: "bg-transparent text-primary",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "px-7 py-2 font-primary text-2xl tracking-wide uppercase sm:px-9 sm:py-2.5 sm:text-3xl",
  icon: "h-10 w-10 sm:h-11 sm:w-11",
  nav: "h-10 px-3.5 font-primary text-base tracking-wide uppercase xl:px-5 xl:text-xl",
  mobileNav:
    "flex h-12 w-full justify-start px-5 font-primary text-2xl tracking-wide uppercase",
};

export function Button({
  variant = "secondary",
  size = "md",
  delayMs = 420,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const { navigate, prefetch } = usePageTransition();

  const ctaClasses = size === "md" ? "group/cta relative overflow-hidden" : "";

  const classes =
    `inline-flex items-center justify-center rounded-full select-none touch-manipulation transition-colors duration-300 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${ctaClasses} ${className}`.trim();

  if ("href" in props && props.href !== undefined) {
    const {
      href,
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onMouseEnter,
      onTouchStart,
      ...rest
    } = props;

    return (
      <Link
        ref={linkRef}
        href={href}
        prefetch={false}
        onMouseEnter={(e) => {
          prefetch(href);
          onMouseEnter?.(e);
        }}
        onTouchStart={(e) => {
          prefetch(href);
          onTouchStart?.(e);
        }}
        onPointerDown={(e) => {
          animateButtonSquash(linkRef.current);
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          animateButtonRelease(linkRef.current);
          onPointerCancel?.(e);
        }}
        onClick={(e) => {
          onClick?.(e);
          animateButtonPress(linkRef.current);
          if (
            href.startsWith("/") &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey
          ) {
            e.preventDefault();
            navigate(href, { delayMs });
          }
        }}
        className={classes}
        {...rest}
      >
        <CtaContent size={size} variant={variant}>
          {children}
        </CtaContent>
      </Link>
    );
  }

  const {
    onClick,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    type = "button",
    ...rest
  } = props as NativeButtonProps;

  return (
    <button
      ref={btnRef}
      type={type}
      onPointerDown={(e) => {
        animateButtonSquash(btnRef.current);
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
      }}
      onPointerCancel={(e) => {
        animateButtonRelease(btnRef.current);
        onPointerCancel?.(e);
      }}
      onClick={(e) => {
        animateButtonPress(btnRef.current);
        onClick?.(e);
      }}
      className={classes}
      {...rest}
    >
      <CtaContent size={size} variant={variant}>
        {children}
      </CtaContent>
    </button>
  );
}
