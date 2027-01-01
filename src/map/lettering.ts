import type { CSSProperties } from "react";

/** The face of every figure and of the title. To change it, change these numbers and `--font-poster` in style.css. */
export const FIGURES = {
  weight: 400,
  /** Height of a digit, as a share of the text size. */
  tall: 0.86,
  /** Widths, as a share of the text size. Every digit but 1 is equally wide. */
  wide: { "1": 0.331, ",": 0.236, "~": 0.493, "–": 0.311, "€": 0.525 } as Record<string, number>,
};

/** On the map the € sign is small and raised, as on a price tag, so that it costs the digits little room. */
export const euroSize = (figure: number) => Math.max(figure * 0.5, 8);
/** The top of the sign and the top of the digits are level. */
export const euroUp = (figure: number) => (figure - euroSize(figure)) * 0.72;
/**
 * From this zoom on, every figure on the map has its € sign, and before it none has. On a wider view the sign would
 * push whole figures off the map. The key always says that they are euros.
 */
const SIGNED_FROM = 1.3;
export const onMap = (line: string, z: number) => (z < SIGNED_FROM ? line.replaceAll("€", "") : line);

/** The average width of a letter in a country's name. */
const LETTER = 0.46;

export const figureWidth = (line: string, size: number) => [...line].reduce((sum, c) => sum + (FIGURES.wide[c] ?? 0.494), 0) * size;
export const mapWidth = (line: string, size: number) => figureWidth(line, size) - (line.includes("€") ? FIGURES.wide["€"]! * (size - euroSize(size)) : 0);
export const nameWidth = (name: string, size: number) => name.length * LETTER * size;
/** The width of pay after tax, in the letters of a name. */
export const payWidth = (pay: string, size: number) => pay.length * 0.52 * size;
/** The sizes of a figure, in pixels. 14 lets many small figures grow, which helps most on a middle brown. */
export const SIZES = [12, 14, 17, 24, 34, 48, 68, 96];
export const SMALLEST = SIZES[0]!;
/** A name is a caption to its figure, in a size from the rest of the site. Smaller figures have none, because it would be too small to read. */
export const nameSize = (figure: number) => (figure < 24 ? 0 : figure < 48 ? 14 : figure < 68 ? 17 : 22);

/** Space between two lines of a figure, and between it and its name, as a share of its size. */
export const LINE_GAP = 0.14;
export const nameGap = (figure: number) => Math.max(4, figure * 0.14);

/** Tells style.css how wide a line of figures is, so that `.fit` can fill the room it has. */
export const fit = (line: string) => ({ "--wide": figureWidth(line, 1).toFixed(3) }) as CSSProperties;
