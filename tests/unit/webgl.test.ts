import { describe, expect, it } from "vitest";
import { canUseWebGL } from "@/utils/webgl";

const fake = (ctx: (kind: string) => unknown) => () => ({ getContext: ctx });

describe("canUseWebGL", () => {
  it("is true when WebGL 2 or WebGL 1 gives a context", () => {
    expect(canUseWebGL(fake((k) => (k === "webgl2" ? {} : null)))).toBe(true);
    expect(canUseWebGL(fake((k) => (k === "webgl" ? {} : null)))).toBe(true);
  });

  it("is false when no context is given or creating one throws", () => {
    expect(canUseWebGL(fake(() => null))).toBe(false);
    expect(
      canUseWebGL(
        fake(() => {
          throw new Error("blocked");
        }),
      ),
    ).toBe(false);
  });
});
