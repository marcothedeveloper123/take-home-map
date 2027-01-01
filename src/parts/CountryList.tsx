import { listNumber } from "../lib/format.ts";
import type { Ranked } from "../lib/rank.ts";
import { Link } from "./Link.tsx";

interface Props {
  rows: Ranked[];
  href: (code: string) => string;
}

/** The ranked list. A reader's own figure is blue. */
export function CountryList({ rows, href }: Props) {
  return (
    <ol>
      {rows.map(({ area, figure, place }) => {
        const own = figure.kind === "changed";
        return (
          <li key={area.code} value={place} className="border-t border-hair">
            <Link href={href(area.code)} className={`flex min-h-11 items-center hover:bg-band wide:min-h-[33px] ${own ? "font-semibold text-pen" : ""}`}>
              <span className={`w-[34px] shrink-0 tabular-nums ${own ? "" : "text-muted"}`}>{place}</span>
              <span className="min-w-0 flex-1">{area.name}</span>
              <span className="pl-2 whitespace-nowrap tabular-nums">{listNumber(figure)}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
