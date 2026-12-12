import type { Section } from "@/data/worldData";
import { labProjects, projects, skillGroups } from "@/data/portfolio";

/** One thing inside a section: a project, a skill group, a social link... */
export type Detail = { section: Section; index: number };

const ABOUT = ["About me", "Education", "Experience", "Where & languages"];
const CONTACT = ["LinkedIn", "GitHub", "Email"];

export function detailCount(s: Section): number {
  switch (s) {
    case "about":
      return ABOUT.length;
    case "projects":
      return projects.length;
    case "skills":
      return skillGroups.length;
    case "lab":
      return labProjects.length;
    case "contact":
      return CONTACT.length;
  }
}

export function detailTitle(d: Detail): string {
  switch (d.section) {
    case "about":
      return ABOUT[d.index];
    case "projects":
      return projects[d.index].title;
    case "skills":
      return skillGroups[d.index].group;
    case "lab":
      return labProjects[d.index].name;
    case "contact":
      return CONTACT[d.index];
  }
}
