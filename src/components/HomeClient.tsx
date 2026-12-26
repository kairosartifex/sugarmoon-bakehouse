"use client";

import { HeroSection } from "./HeroSection";
import { WhySugarmoonSection } from "./WhySugarmoonSection";
import { BakedStackSection } from "./BakedStackSection";
import { AboutSection } from "./AboutSection";

export function HomeClient() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <WhySugarmoonSection />
      <BakedStackSection />
      <AboutSection />
    </main>
  );
}
