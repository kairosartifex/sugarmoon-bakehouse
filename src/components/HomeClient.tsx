"use client";

import { HeroSection } from "./HeroSection";
import { WhySugarmoonSection } from "./WhySugarmoonSection";

export function HomeClient() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <WhySugarmoonSection />
    </main>
  );
}
