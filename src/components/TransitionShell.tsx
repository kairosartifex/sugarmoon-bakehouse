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
        color1="#3C1955"
        color2="#D2AAF0"
        color3="#FFE169"
      />
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
