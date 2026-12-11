import type { Metadata } from "next";

// Temporary design-review routes for comparing hero variants. Remove after the decision.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PreviewLayout({ children }: LayoutProps<"/preview">) {
  return children;
}
