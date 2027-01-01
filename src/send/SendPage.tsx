import { useEffect, useRef } from "react";
import { useCountryColours } from "../country/useCountryColours.ts";
import type { Area } from "../lib/types.ts";
import { outline } from "../map/atlas.ts";
import { Failed } from "../parts/Failed.tsx";
import { Link } from "../parts/Link.tsx";
import { NotFound } from "../parts/NotFound.tsx";
import { PageHeader } from "../parts/PageHeader.tsx";
import { SiteFoot } from "../parts/SiteFoot.tsx";
import { useSite } from "../state/site.tsx";
import { SendForm } from "./SendForm.tsx";
import { useLetter } from "./useLetter.ts";

/** The form for one country, and the word that it was sent. */
function Letter({ area, areas }: { area: Area; areas: Area[] }) {
  const { changes, mine, href } = useSite();
  const change = changes[area.code];
  const letter = useLetter(area, areas, change);
  const sent = letter.state === "sent";
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!sent) return;
    title.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, [sent]);
  return (
    <>
      <h1 ref={title} tabIndex={-1} className="text-title outline-none">{sent ? "Sent" : change ? "Send us this figure" : "Tell us what looks wrong"}</h1>
      {sent ? <p className="mt-2">Thank you, we have it. We look for an official figure behind it, and the map changes only when we find one.</p> : <SendForm area={area} letter={letter} {...(change && { change })} />}
      <p className="mt-4 flex flex-wrap gap-x-6">
        <Link href={href(`/country/${area.code}`)} className="link py-1.5">Back to {area.name}</Link>
        {sent && change && <Link href={href("/")} className="link py-1.5">See {mine ? "your" : "the reader’s"} map</Link>}
      </p>
    </>
  );
}

/** Where a reader sends us a better figure for one country, or says why ours looks wrong. */
export function SendPage({ code }: { code: string }) {
  const { loading, retry, href } = useSite();
  const areas = loading.status === "ready" ? loading.areas : [];
  const area = areas.find((a) => a.code === code);
  const unknown = !outline(code) || (loading.status === "ready" && !area);
  const colours = useCountryColours(area);
  return (
    <main id="main" tabIndex={-1} className="country outline-none" style={colours}>
      <PageHeader />
      <div className="send mt-3">
        {!area && <h1 className="sr-only">Send us a figure</h1>}
        {unknown && <><NotFound typed={code} /><Link href={href("/", { list: "" })} className="link mt-3 inline-block">See all countries</Link></>}
        {!unknown && loading.status === "failed" && <div className="sheet"><Failed title="The form didn’t load" retry={retry} /></div>}
        {!unknown && loading.status === "loading" && <p role="status" className="late">Loading the form…</p>}
        {area && <Letter key={code} area={area} areas={areas} />}
      </div>
      <SiteFoot />
    </main>
  );
}
