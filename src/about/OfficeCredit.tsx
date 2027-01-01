import type { Area } from "../lib/types.ts";
import { outline } from "../map/atlas.ts";
import { Outside } from "../parts/Link.tsx";
import { creditOf, licenceOf, type Office } from "./credits.ts";
import { Words } from "./Words.tsx";

/** One publisher: whose figure it gives, the credit it asks for, and its source and licence. */
export function OfficeCredit({ office, areas }: { office: Office; areas?: Area[] }) {
  const country = office.area && outline(office.area)?.name;
  const source = office.source ?? areas?.find((a) => a.code === office.area)?.sources[0]?.url;
  const licence = licenceOf(office);
  const about = country ? `${country}: ${office.name}` : office.name;
  return (
    <li className="break-inside-avoid border-t border-rule py-3">
      <h3 className="font-semibold">{office.name}{country && !office.name.includes(country) && `, ${country}`}</h3>
      <p><Words text={creditOf(office) ?? office.says} /></p>
      <p className="flex flex-wrap gap-x-5">
        {source && <Outside href={source} className="link py-1">Source <span className="sr-only">of {about}</span></Outside>}
        {office.terms && <Outside href={office.terms} className="link py-1">Terms <span className="sr-only">of {about}</span></Outside>}
        {licence && <Outside href={licence.url} className="link py-1">{licence.title}<span className="sr-only">, licence of {about}</span></Outside>}
      </p>
    </li>
  );
}
