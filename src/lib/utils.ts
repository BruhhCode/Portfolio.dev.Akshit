import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Global UI events so any component can open the chat or command palette. */
export const uiEvents = {
  openChat: (prompt?: string) =>
    window.dispatchEvent(new CustomEvent("ui:open-chat", { detail: { prompt } })),
  openPalette: () => window.dispatchEvent(new CustomEvent("ui:open-palette")),
};
