import { notOnMap } from "../lib/search.ts";
import { plainButton } from "./buttons.ts";

/** Says whether a country is real but not on the map yet, or unknown. */
export function NotFound({ typed, clear }: { typed: string; clear?: () => void }) {
  const known = notOnMap(typed);
  return (
    <div role="status">
      <p className="font-semibold">{known ? `${known} isn’t on the map yet` : `We don’t know a country called “${typed}”`}</p>
      <p className="mt-1">
        {known ? "We haven’t checked whether it publishes a median we can compare." : "Check the spelling, or clear the field and pick from the list."}
      </p>
      {clear && <button type="button" onClick={clear} className={`${plainButton} mt-4`}>Clear</button>}
    </div>
  );
}
