import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Battle } from "@/components/ui/Battle";
import { newBattle } from "@/data/battle";
import { initialGameState, useGameStore } from "@/store/useGameStore";

/** Server rendering reads the store's initial state, so copy the live state there to render it. */
const first = useGameStore.getInitialState();
const saved = { ...first };
const html = () => {
  Object.assign(first, useGameStore.getState());
  return renderToStaticMarkup(createElement(Battle));
};
afterEach(() => {
  Object.assign(first, saved);
});

beforeEach(() => {
  useGameStore.setState({
    ...initialGameState(),
    started: true,
    partner: "mossmop",
    modal: "battle",
    battle: newBattle(),
  });
});

describe("the battle window", () => {
  it("move buttons never use disabled, so keyboard focus stays on them", () => {
    const h = html();
    expect(h).toMatch(/Full-stack Rush/);
    expect(h).not.toMatch(/<button[^>]*\sdisabled/);
    expect(h).toMatch(/aria-disabled="false"/);
  });

  it("on a loss it still shows the move you made", () => {
    useGameStore.setState({
      battle: {
        ...newBattle(),
        you: 0,
        phase: "lost",
        log: [
          "Mossmop used Full-stack Rush for 8!",
          "Gearbolt used Bolt Bash for 7.",
          "Mossmop needs a rest.",
        ],
      },
    });
    const h = html();
    expect(h).toMatch(/Mossmop used Full-stack Rush for 8!/);
    expect(h).toMatch(/needs a rest/);
  });
});
