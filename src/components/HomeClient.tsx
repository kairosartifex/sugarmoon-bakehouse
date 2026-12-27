"use client";

import { HeroSection } from "./HeroSection";
import { CookieClubSection } from "./CookieClubSection";
import { WhySugarmoonSection } from "./WhySugarmoonSection";
import { BakedStackSection } from "./BakedStackSection";

export function HomeClient() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <CookieClubSection />
      <WhySugarmoonSection />
      <BakedStackSection />
    </main>
  );
}
