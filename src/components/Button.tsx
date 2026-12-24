"use client";

import { useRef } from "react";
import Link from "next/link";
import { animateButtonPress } from "@/lib/buttonMotion";

type ButtonVariant = "secondary" | "surface";
type ButtonSize = "md" | "icon";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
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
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "px-7 py-2 font-primary text-2xl tracking-wide uppercase sm:px-9 sm:py-2.5 sm:text-3xl",
  icon: "h-10 w-10 sm:h-11 sm:w-11",
};

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const classes = `inline-flex items-center justify-center rounded-full ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();

  if ("href" in props && props.href !== undefined) {
    const { href, onClick, ...rest } = props;
    return (
      <Link
        ref={linkRef}
        href={href}
        onClick={(e) => {
          animateButtonPress(linkRef.current);
          onClick?.(e);
        }}
        className={classes}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  const { onClick, type = "button", ...rest } = props as NativeButtonProps;
  return (
    <button
      ref={btnRef}
      type={type}
      onClick={(e) => {
        animateButtonPress(btnRef.current);
        onClick?.(e);
      }}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
}
