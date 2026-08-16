import { render, screen } from "@testing-library/react";
import { Stats } from "@/components/sections/Stats";

describe("Stats Section", () => {
  it("renders every stat value and label from the profile", () => {
    render(<Stats />);
    expect(screen.getByText("+3")).toBeInTheDocument();
    expect(screen.getByText(/Years lorem/i)).toBeInTheDocument();
  });
});
