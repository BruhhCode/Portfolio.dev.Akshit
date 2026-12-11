import { Hero } from "@/components/hero/hero";
import {
  ClosingCTA,
  FeaturedWork,
  HowIBuild,
  LabTeaser,
  SkillsSection,
} from "@/components/sections/home-sections";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedWork />
      <HowIBuild />
      <SkillsSection />
      <LabTeaser />
      <ClosingCTA />
    </>
  );
}
