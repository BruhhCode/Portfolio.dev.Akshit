import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Portrait } from "@/components/ui/Journal";

const draw = (met: boolean) =>
  renderToStaticMarkup(createElement(Portrait, { id: "tidelume", met }));

describe("journal portraits", () => {
  it("an unmet creature is a dark shape drawn with an SVG filter, which every browser supports", () => {
    const html = draw(false);
    // Safari ignores CSS filters on elements inside an SVG, so they must not be used.
    expect(html).not.toMatch(/brightness\(/);
    const ref = html.match(/filter="url\(#([^)]+)\)"/);
    expect(ref).not.toBeNull();
    expect(html).toContain(`id="${ref![1]}"`);
    expect(html).toContain("feColorMatrix");
  });

  it("a met creature is drawn in colour, with no filter", () => {
    expect(draw(true)).not.toMatch(/filter=/);
  });
});
