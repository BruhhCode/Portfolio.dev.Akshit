import { HeroA } from "@/components/hero/hero-a";
import { HeroB } from "@/components/hero/hero-b";
import {
  ClosingCTA,
  FeaturedWork,
  HowIBuild,
  LabTeaser,
  SkillsSection,
  StackMarquee,
} from "@/components/sections/home-sections";
import { HERO_VARIANT } from "@/lib/site";

export default function Home() {
  return (
    <>
      {HERO_VARIANT === "a" ? <HeroA /> : <HeroB />}
      <StackMarquee />
      <FeaturedWork />
      <HowIBuild />
      <SkillsSection />
      <LabTeaser />
      <ClosingCTA />
    </>
  );
}
