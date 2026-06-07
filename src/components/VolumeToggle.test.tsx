import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VolumeToggle } from "./VolumeToggle";

describe("VolumeToggle", () => {
  const defaultStates = { 1: 1, 2: 0, 3: 2 };

  it("renders correct number of buttons", () => {
    const onChange = vi.fn();
    render(<VolumeToggle total={3} states={defaultStates} onChange={onChange} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(3);
  });

  it("renders buttons labeled 1, 2, 3", () => {
    render(<VolumeToggle total={3} states={defaultStates} onChange={vi.fn()} />);
    expect(screen.getByText("1")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
  });

  it("calls onChange with the volume number when clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<VolumeToggle total={3} states={defaultStates} onChange={onChange} />);
    await user.click(screen.getByText("2"));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("applies correct title based on state", () => {
    render(<VolumeToggle total={3} states={defaultStates} onChange={vi.fn()} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveAttribute("title", "En colección");
    expect(buttons[1]).toHaveAttribute("title", "Sin estado");
    expect(buttons[2]).toHaveAttribute("title", "Pedido (pendiente)");
  });

  it("applies sm class when size is sm", () => {
    const { container } = render(<VolumeToggle total={1} states={{ 1: 0 }} onChange={vi.fn()} size="sm" />);
    const btn = container.querySelector("button");
    expect(btn!.className).toContain("w-[30px]");
    expect(btn!.className).toContain("h-[30px]");
  });

  it("applies md class by default", () => {
    const { container } = render(<VolumeToggle total={1} states={{ 1: 0 }} onChange={vi.fn()} />);
    const btn = container.querySelector("button");
    expect(btn!.className).toContain("w-[34px]");
    expect(btn!.className).toContain("h-[34px]");
  });

  it("defaults missing states to 0", () => {
    render(<VolumeToggle total={3} states={{}} onChange={vi.fn()} />);
    const buttons = screen.getAllByRole("button");
    buttons.forEach((btn) => {
      expect(btn).toHaveAttribute("title", "Sin estado");
    });
  });
});
