import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { WorkGrid } from "@/components/work/work-grid";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects by Akshit Sharma: BLOCKLY (Godot mobile game), Deal Canvas, internal AI automation, and client websites.",
};

export default function WorkPage() {
  return (
    <div className="container-page pt-32 pb-10 md:pt-40">
      <p className="eyebrow">Work</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2.4rem,4vw+1rem,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
        Products, automations and games — <span className="serif-accent text-accent">built with AI</span>,
        owned by me.
      </h1>
      <p className="mt-5 mb-14 max-w-2xl text-lg text-muted">
        Each card shows its Human ⟷ AI split. Open a project for the full story, including the honest
        limits.
      </p>
      <h2 className="sr-only">Projects</h2>
      <WorkGrid projects={getProjects()} />
    </div>
  );
}
