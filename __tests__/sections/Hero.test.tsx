import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/sections/Hero";

describe("Hero Section", () => {
  it("renders the intro kicker, headline, and grayscale portrait placeholder", () => {
    render(<Hero />);
    expect(screen.getByText(/01 — Intro/i)).toBeInTheDocument();
    expect(screen.getByText(/View resume/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Portrait photo/i })).toBeInTheDocument();
  });
});
