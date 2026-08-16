import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Modernist Button Component", () => {
  it("renders with flush corners and the accent primary fill", () => {
    render(<Button variant="default">View resume</Button>);
    const btn = screen.getByRole("button", { name: /view resume/i });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toContain("rounded-none");
    expect(btn.className).toContain("bg-accent");
  });

  it("renders the secondary variant with a 2px divider border", () => {
    render(<Button variant="secondary">Get in touch</Button>);
    const btn = screen.getByRole("button", { name: /get in touch/i });
    expect(btn.className).toContain("border-2");
    expect(btn.className).toContain("border-divider");
  });
});
