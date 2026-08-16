import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "@/components/Header";

describe("Header Mode Switcher", () => {
  it("switches active mode on button click", () => {
    const onModeChange = jest.fn();
    render(<Header activeMode="default" onModeChange={onModeChange} />);
    fireEvent.click(screen.getByRole("button", { name: /terminal/i }));
    expect(onModeChange).toHaveBeenCalledWith("terminal");
  });

  it("marks the active mode button as pressed", () => {
    render(<Header activeMode="ai" onModeChange={jest.fn()} />);
    expect(screen.getByRole("button", { name: /^ai$/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
});
