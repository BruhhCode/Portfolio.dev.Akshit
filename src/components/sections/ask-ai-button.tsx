"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uiEvents } from "@/lib/utils";

export function AskAIButton({ prompt, label = "Ask my AI" }: { prompt?: string; label?: string }) {
  return (
    <Button variant="secondary" size="lg" onClick={() => uiEvents.openChat(prompt)}>
      <Sparkles className="size-4 text-accent" /> {label}
    </Button>
  );
}
