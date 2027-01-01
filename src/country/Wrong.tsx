import { Link } from "../parts/Link.tsx";

/** The one way to disagree with a figure. It opens the reader's own version, and from there the form for those without a figure. */
export const Wrong = ({ href }: { href: string }) => <p className="mt-1.5"><Link href={href} stay className="link inline-block py-1.5">Does this look wrong?</Link></p>;
