import { HeroA as Hero } from "@/components/hero/hero-a";
import {
  ClosingCTA,
  FeaturedWork,
  HowIBuild,
  LabTeaser,
  SkillsSection,
  StackMarquee,
} from "@/components/sections/home-sections";

export default function Home() {
  return (
    <>
      <Hero />
      <StackMarquee />
      <FeaturedWork />
      <HowIBuild />
      <SkillsSection />
      <LabTeaser />
      <ClosingCTA />
    </>
  );
}
