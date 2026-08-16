import { render, screen } from "@testing-library/react";
import { About } from "@/components/sections/About";

describe("About Section", () => {
  it("renders the about kicker and bio copy", () => {
    render(<About />);
    expect(screen.getByText(/02 — About/i)).toBeInTheDocument();
    expect(screen.getByText(/Lorem ipsum dolor sit amet/i)).toBeInTheDocument();
  });
});
