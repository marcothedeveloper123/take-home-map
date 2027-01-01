import type { Sides } from "../map/frames.ts";

/** Whole screens, with the sides that the words of poster.css and a phone's edges take. */
export const FRAMES: [string, number, number, Partial<Sides>][] = [
  ["320 x 568", 320, 568, { top: 135, bottom: 159 }],
  ["390 x 664", 390, 664, { top: 158, bottom: 160 }],
  ["390 x 844", 390, 844, { top: 158, bottom: 160 }],
  ["390 x 844, without the line on tapping", 390, 844, { top: 137, bottom: 160 }],
  ["402 x 680, without the line on tapping", 402, 680, { top: 140, bottom: 140 }],
  ["768 x 1024", 768, 1024, { top: 215, bottom: 165 }],
  ["568 x 320", 568, 320, { left: 218 }],
  ["667 x 375", 667, 375, { left: 263 }],
  ["844 x 262, a phone on its side under Safari's tabs", 844, 262, { left: 429, right: 59, bottom: 21 }],
  ["932 x 430", 932, 430, { left: 429, right: 59, bottom: 21 }],
  ["1024 x 768", 1024, 768, { left: 239 }],
  ["1440 x 900", 1440, 900, { left: 370 }],
  ["2560 x 1080", 2560, 1080, { left: 370 }],
];
/** The two zoom buttons, in the top right corner. The narrowest phones stack them. */
export const buttons = (w: number) => (w < 360 ? { w: 54, h: 99 } : { w: 99, h: 54 });
