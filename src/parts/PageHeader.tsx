import { SITE } from "../lib/name.ts";
import { useSite } from "../state/site.tsx";
import { Link } from "./Link.tsx";

/** The line along the top of every page except the map. */
export function PageHeader({ how = true }: { how?: boolean }) {
  const { href } = useSite();
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-4 pt-[max(8px,env(safe-area-inset-top))] pane:pt-4">
      <Link href={href("/")} className="py-2 font-semibold hover:underline">{SITE}</Link>
      <nav aria-label="Site" className="flex gap-5 text-body pane:gap-7">
        <Link href={href("/")} className="link py-2">Back to map</Link>
        {how && <Link href={href("/how-we-check")} className="link hidden py-2 min-[480px]:inline">How we check</Link>}
      </nav>
    </header>
  );
}
