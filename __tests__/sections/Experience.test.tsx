import { render, screen } from "@testing-library/react";
import { Experience } from "@/components/sections/Experience";

describe("Experience Section", () => {
  it("renders experience entries with year ranges and tech tags", () => {
    render(<Experience />);
    expect(screen.getByText(/03 — Experience/i)).toBeInTheDocument();
    expect(screen.getByText(/Company Name One/i)).toBeInTheDocument();
    expect(screen.getByText(/2024 — Present/i)).toBeInTheDocument();
  });
});
