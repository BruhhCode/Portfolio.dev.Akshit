import { NextResponse, type NextRequest } from "next/server";
import { projectsData } from "@/content/projects";

// With Cache Components, a notFound() inside the page streams after a 200 shell. Checking the
// slug here, before rendering starts, gives unknown project URLs a real 404 status.
const caseStudySlugs = new Set(projectsData.filter((p) => !p.comingSoon).map((p) => p.slug));

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !caseStudySlugs.has(decodeURIComponent(slug))) {
    // Rewriting to a path no route matches renders the app's not-found page with status 404.
    return NextResponse.rewrite(new URL("/__not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/work/:slug",
};
