"use client";

import dynamic from "next/dynamic";

// Loaded after the page is interactive so they never block first paint.
const CommandPalette = dynamic(() => import("@/components/command/command-palette"), { ssr: false });
const AskAkshit = dynamic(() => import("@/components/chat/ask-akshit"), { ssr: false });

export function Overlays() {
  return (
    <>
      <CommandPalette />
      <AskAkshit />
    </>
  );
}
