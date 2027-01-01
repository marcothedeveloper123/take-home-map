const asks = (query: string) => typeof matchMedia === "function" && matchMedia(query).matches;

/** The reader asked their device for less motion. */
export const still = () => asks("(prefers-reduced-motion: reduce)");
/** The main pointer is a mouse or a trackpad, so people click. */
export const clicks = () => asks("(hover: hover) and (pointer: fine)");
