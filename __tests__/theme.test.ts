import config from "../tailwind.config";

describe("Modernist Theme Config", () => {
  it("enforces zero border radius and the Lato font family", () => {
    const themeExtend = config.theme?.extend as any;
    expect(themeExtend?.borderRadius?.DEFAULT).toBe("0px");
    expect(themeExtend?.fontFamily?.sans.join(",").toLowerCase()).toContain("lato");
  });

  it("wires the accent color to the Modernist red token", () => {
    const themeExtend = config.theme?.extend as any;
    expect(themeExtend?.colors?.accent?.DEFAULT).toBe("var(--color-accent)");
  });
});
