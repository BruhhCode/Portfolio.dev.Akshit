import { describe, expect, it } from "vitest";
import { keyAction } from "@/utils/keyRouting";
import { startsGame } from "@/utils/keyRouting";

describe("keyAction", () => {
  it("walks with arrows and WASD even when a HUD button has focus", () => {
    expect(keyAction("ArrowDown", "control")).toEqual({
      kind: "dir",
      dir: "down",
    });
    expect(keyAction("KeyA", "control")).toEqual({ kind: "dir", dir: "left" });
    expect(keyAction("ArrowUp", "none")).toEqual({ kind: "dir", dir: "up" });
  });

  it("leaves Space and Enter to a focused button or an open window", () => {
    expect(keyAction("Space", "control")).toBeNull();
    expect(keyAction("Enter", "dialog")).toBeNull();
    expect(keyAction("Space", "none")).toEqual({ kind: "a" });
  });

  it("leaves every key but Escape to a text field, and arrows to an open window", () => {
    expect(keyAction("KeyW", "text")).toBeNull();
    expect(keyAction("ArrowLeft", "text")).toBeNull();
    expect(keyAction("ArrowRight", "dialog")).toBeNull();
    expect(keyAction("Escape", "text")).toEqual({ kind: "b" });
    expect(keyAction("Escape", "dialog")).toEqual({ kind: "b" });
  });
});

describe("map key", () => {
  it("M opens the town map unless typing or a window is open", () => {
    expect(keyAction("KeyM", "none")).toEqual({ kind: "map" });
    expect(keyAction("KeyM", "control")).toEqual({ kind: "map" });
    expect(keyAction("KeyM", "text")).toBe(null);
    expect(keyAction("KeyM", "dialog")).toBe(null);
  });
});

describe("journal key", () => {
  it("J opens the field journal unless typing or a window is open", () => {
    expect(keyAction("KeyJ", "none")).toEqual({ kind: "journal" });
    expect(keyAction("KeyJ", "control")).toEqual({ kind: "journal" });
    expect(keyAction("KeyJ", "text")).toBe(null);
    expect(keyAction("KeyJ", "dialog")).toBe(null);
  });
});

describe("title screen keys", () => {
  it("browser and navigation keys keep their normal job", () => {
    for (const code of [
      "F5",
      "F11",
      "F12",
      "Tab",
      "PageDown",
      "PageUp",
      "Home",
      "End",
    ])
      expect(startsGame(code)).toBe(false);
  });
  it("letters, arrows, Space and Enter start the game", () => {
    for (const code of ["KeyX", "ArrowUp", "Space", "Enter", "Escape", "KeyM"])
      expect(startsGame(code)).toBe(true);
  });
});
