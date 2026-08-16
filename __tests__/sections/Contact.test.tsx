import { render, screen } from "@testing-library/react";
import { Contact } from "@/components/sections/Contact";

describe("Contact Section", () => {
  it("renders a mailto link to the profile email", () => {
    render(<Contact />);
    const link = screen.getByRole("link", { name: /Send an email/i });
    expect(link).toHaveAttribute("href", "mailto:hello@kennethfranco.com");
    expect(screen.getByText("hello@kennethfranco.com")).toBeInTheDocument();
  });
});
