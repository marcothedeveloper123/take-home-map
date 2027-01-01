/** The part of the address that the whole site lives under: "/", or "/take-home/" where it is hosted. It always ends with a slash. */
const base = () => import.meta.env.BASE_URL;

/** The address of a page or file of this site, from a path that starts with a slash. */
export const outward = (path: string) => base() + path.slice(1);

/** The path within the site, or undefined when the address lies outside it. */
export function inward(pathname: string): string | undefined {
  if (`${pathname}/` === base()) return "/";
  return pathname.startsWith(base()) ? `/${pathname.slice(base().length)}` : undefined;
}
