import { describe, expect, it } from "vitest";
import { keyAction } from "@/utils/keyRouting";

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
