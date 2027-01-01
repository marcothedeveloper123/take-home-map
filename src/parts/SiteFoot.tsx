import { useSite } from "../state/site.tsx";
import { Link } from "./Link.tsx";

/** The quiet links at the foot of every page and of the list. The opening map has none. */
export function SiteFoot({ className = "mt-10" }: { className?: string }) {
  const { href } = useSite();
  return (
    <nav aria-label="About this site" className={`flex gap-6 text-small ${className}`}>
      <Link href={href("/credits")} className="link py-2">Credits</Link>
      <Link href={href("/privacy")} className="link py-2">Privacy</Link>
    </nav>
  );
}
