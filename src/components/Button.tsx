"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  animateButtonPress,
  animateButtonRelease,
  animateButtonSquash,
} from "@/lib/buttonMotion";
import { usePageTransition } from "./PageTransitionContext";

type ButtonVariant = "secondary" | "surface" | "ghost";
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
  secondary: "bg-secondary text-primary",
  surface: "bg-white-lilac text-primary",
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
  delayMs = 150,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const { navigate, prefetch } = usePageTransition();

  const classes =
    `inline-flex items-center justify-center rounded-full select-none touch-manipulation ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();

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
          animateButtonRelease(linkRef.current);
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          animateButtonRelease(linkRef.current);
          onPointerCancel?.(e);
        }}
        onClick={(e) => {
          onClick?.(e);
          if (
            href.startsWith("/") &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey
          ) {
            e.preventDefault();
            if (e.detail === 0) {
              animateButtonPress(linkRef.current);
            }
            navigate(href, { delayMs });
          }
        }}
        className={classes}
        {...rest}
      >
        {children}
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
        animateButtonRelease(btnRef.current);
        onPointerUp?.(e);
      }}
      onPointerCancel={(e) => {
        animateButtonRelease(btnRef.current);
        onPointerCancel?.(e);
      }}
      onClick={(e) => {
        if (e.detail === 0) {
          animateButtonPress(btnRef.current);
        }
        onClick?.(e);
      }}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
}
