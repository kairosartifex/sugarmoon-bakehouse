"use client";

import { PageTransitionProvider } from "./PageTransitionContext";
import { Navbar } from "./Navbar";
import { CustomCursor } from "./CustomCursor";

export function TransitionShell({ children }: { children: React.ReactNode }) {
  return (
    <PageTransitionProvider>
      <div className="flex min-h-dvh w-full flex-col bg-plum-violet text-foreground">
        <CustomCursor />
        <Navbar />
        <div className="flex flex-1 flex-col pb-24 lg:pb-0">{children}</div>
      </div>
    </PageTransitionProvider>
  );
}
