"use client";

import { PageTransitionProvider } from "./PageTransitionContext";
import { Navbar } from "./Navbar";
import { CustomCursor } from "./CustomCursor";
import { SmoothScroll } from "./SmoothScroll";

export function TransitionShell({ children }: { children: React.ReactNode }) {
  return (
    <PageTransitionProvider>
      <div className="flex min-h-dvh w-full flex-col bg-plum-violet text-foreground">
        <SmoothScroll />
        <CustomCursor />
        <Navbar />
        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    </PageTransitionProvider>
  );
}
