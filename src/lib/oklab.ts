/** Mixes colours evenly to the eye, in the Oklab colour space. */
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => {
  const x = Math.max(0, Math.min(1, c));
  return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
};

type Triple = [number, number, number];

function oklab(hex: string): Triple {
  const [r, g, b] = [1, 3, 5].map((i) => linear(Number.parseInt(hex.slice(i, i + 2), 16) / 255)) as Triple;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function hex([L, a, b]: Triple): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${rgb.map((c) => gamma(c).toString(16).padStart(2, "0")).join("")}`;
}

export function mix(from: string, to: string, t: number): string {
  const a = oklab(from);
  const b = oklab(to);
  return hex(a.map((x, i) => x + ((b[i] ?? 0) - x) * t) as Triple);
}

/** How different two colours look. */
export const apart = (a: string, b: string) => Math.hypot(...oklab(a).map((x, i) => x - oklab(b)[i]!));

export const lightness = (colour: string) => oklab(colour)[0];

const luminance = (colour: string) => [1, 3, 5].reduce((sum, i, k) => sum + linear(Number.parseInt(colour.slice(i, i + 2), 16) / 255) * [0.2126, 0.7152, 0.0722][k]!, 0);

/** How well one colour reads on another, from 1 to 21. Small text needs 4.5. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The same hue, lighter or darker, with a share of its strength kept. */
export function shade(colour: string, light: number, keep: number): string {
  const [, a, b] = oklab(colour);
  return hex([light, a * keep, b * keep]);
}
