import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SerieCard } from "./SerieCard";
import type { Serie } from "../lib/types";

function makeSerie(overrides: Partial<Serie> = {}): Serie {
  return {
    id: 1,
    titulo: "Test Manga",
    autor: "Test Author",
    editorial: "Test Editorial",
    estado_manga: "FINALIZADO",
    estado_col: "INCOMPLETO",
    total_vols: 5,
    nota: "",
    cover_url: null,
    created_at: new Date().toISOString(),
    volumes: [
      { id: 1, serie_id: 1, numero: 1, estado: 1 },
      { id: 2, serie_id: 1, numero: 2, estado: 1 },
      { id: 3, serie_id: 1, numero: 3, estado: 0 },
      { id: 4, serie_id: 1, numero: 4, estado: 2 },
      { id: 5, serie_id: 1, numero: 5, estado: 3 },
    ],
    ...overrides,
  };
}

describe("SerieCard", () => {
  const defaultProps = {
    serie: makeSerie(),
    index: 0,
    view: "grid" as const,
    onDetail: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
  };

  it("renders the title", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("Test Manga")).toBeTruthy();
  });

  it("renders the author", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("Test Author")).toBeTruthy();
  });

  it("shows owned/total count", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("2/5")).toBeTruthy();
  });

  it("shows percentage", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("40%")).toBeTruthy();
  });

  it("shows estado_manga badge", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("FINALIZADO")).toBeTruthy();
  });

  it("shows estado_col badge", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("INCOMPLETO")).toBeTruthy();
  });

  it("shows editorial badge", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.getByText("Test Editorial")).toBeTruthy();
  });

  it("shows nota chip when nota is set", () => {
    const serie = makeSerie({ nota: "COMPRADO" });
    render(<SerieCard {...defaultProps} serie={serie} />);
    expect(screen.getByText("COMPRADO")).toBeTruthy();
  });

  it("does not show nota chip when nota is empty", () => {
    render(<SerieCard {...defaultProps} />);
    expect(screen.queryByText("COMPRADO")).toBeNull();
  });

  it("calls onDetail when title is clicked", async () => {
    const user = userEvent.setup();
    const onDetail = vi.fn();
    render(<SerieCard {...defaultProps} onDetail={onDetail} />);
    await user.click(screen.getByText("Test Manga"));
    expect(onDetail).toHaveBeenCalledWith(1);
  });

  it("calls onEdit when edit button is clicked", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<SerieCard {...defaultProps} onEdit={onEdit} />);
    await user.click(screen.getByTitle("Editar"));
    expect(onEdit).toHaveBeenCalledWith(1);
  });

  it("calls onDelete when delete button is clicked", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<SerieCard {...defaultProps} onDelete={onDelete} />);
    await user.click(screen.getByTitle("Eliminar"));
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it("renders in cover mode with different layout", () => {
    render(<SerieCard {...defaultProps} view="cover" />);
    // Cover mode uses "cover-card" class
    const coverCard = document.querySelector(".cover-card");
    expect(coverCard).toBeTruthy();
  });

  it("shows estado_manga as Finalizado with FINALIZADO state", () => {
    render(<SerieCard {...defaultProps} view="cover" />);
    expect(screen.getByText("Finalizado")).toBeTruthy();
  });

  it("shows estado_manga as En emisión with EN EMISION state", () => {
    const serie = makeSerie({ estado_manga: "EN EMISION" });
    render(<SerieCard {...defaultProps} serie={serie} view="cover" />);
    expect(screen.getByText("En emisión")).toBeTruthy();
  });

  it("renders dots via dangerouslySetInnerHTML in grid mode", () => {
    const { container } = render(<SerieCard {...defaultProps} />);
    // The dots div should contain vol-dot elements
    const volDots = container.querySelectorAll(".vol-dot");
    expect(volDots.length).toBeGreaterThan(0);
  });
});
