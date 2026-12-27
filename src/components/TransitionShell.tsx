"use client";

import { PageTransitionProvider } from "./PageTransitionContext";
import { CartProvider } from "./CartContext";
import { Navbar } from "./Navbar";
import { CustomCursor } from "./CustomCursor";
import { SmoothScrollProvider } from "./SmoothScroll";
import { Footer } from "./Footer";

export function TransitionShell({ children }: { children: React.ReactNode }) {
  return (
    <PageTransitionProvider>
      <CartProvider>
        <SmoothScrollProvider>
          <div className="flex min-h-dvh w-full flex-col bg-plum-violet text-foreground">
            <CustomCursor />
            <Navbar />
            <div className="flex flex-1 flex-col">{children}</div>
            <Footer />
          </div>
        </SmoothScrollProvider>
      </CartProvider>
    </PageTransitionProvider>
  );
}
