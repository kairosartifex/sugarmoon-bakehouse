"use client";

import { usePathname } from "next/navigation";
import { CircleRevealLoader } from "./Preloader";
import { Navbar } from "./Navbar";

export function TransitionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh w-full flex-col bg-plum-violet text-foreground">
      <CircleRevealLoader
        key={pathname}
        color1="oklch(29.76% 0.1063 308.03)"
        color2="oklch(79.77% 0.1056 310.13)"
        color3="oklch(91.20% 0.1423 95.39)"
      />
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
