import type { Area, Source } from "../lib/types.ts";
import { Link } from "../parts/Link.tsx";
import { useSite } from "../state/site.tsx";
import { MoveCard } from "./MoveCard.tsx";
import { OwnActions } from "./OwnActions.tsx";
import { OwnForm } from "./OwnForm.tsx";
import { Sentence } from "./Sentence.tsx";
import { priceSentence } from "./prices.ts";
import { sentence } from "./slip.ts";
import type { OwnFigure } from "./useOwnFigure.ts";

/** Under the reader's own bar: the form, what the figure does to the ranking, and who can see it. */
export function OwnSheet({ area, areas, own, working }: { area: Area; areas: Area[]; own: OwnFigure; /** The reader's figure as a source, once it can be worked out. */ working?: Source }) {
  const { mine, href } = useSite();
  const { held, draft, result, fresh, set, remove } = own;
  return (
    <div className="sheet">
      <OwnForm key={fresh} area={area} draft={draft} result={result} set={set} mine={mine || !held} without={!held && <p>No figure? <Link href={href(`/country/${area.code}/send`)} className="link inline-block py-1">Tell us what looks wrong</Link></p>} />
      <div aria-live="polite">{held && <div className="mt-4"><MoveCard area={area} areas={areas} /></div>}</div>
      {working && <div className="own-sum mt-2"><Sentence parts={sentence(working)} name="" /><Sentence parts={priceSentence(area, working, true)} name="" /></div>}
      {held ? <OwnActions code={area.code} remove={remove} /> : <p className="mt-3">Only you and people with your link will see it. <Link href={href(`/country/${area.code}`)} stay className="link inline-block py-1">Cancel</Link></p>}
    </div>
  );
}
