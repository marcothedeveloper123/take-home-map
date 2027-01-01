import type { CSSProperties } from "react";
import { spoken } from "../lib/format.ts";
import { published } from "../lib/pay.ts";
import { outline } from "../map/atlas.ts";
import { Failed } from "../parts/Failed.tsx";
import { Link } from "../parts/Link.tsx";
import { NotFound } from "../parts/NotFound.tsx";
import { PageHeader } from "../parts/PageHeader.tsx";
import { SiteFoot } from "../parts/SiteFoot.tsx";
import { useSite } from "../state/site.tsx";
import { useCountryColours } from "./useCountryColours.ts";
import { Payslip } from "./Payslip.tsx";

/** One country's payslip. It stands on the colour the country has on the published map. */
export function CountryPage({ code, from }: { code: string; from?: string }) {
  const { loading, retry, href } = useSite();
  const areas = loading.status === "ready" ? loading.areas : [];
  const area = areas.find((a) => a.code === code);
  const name = area?.name ?? outline(code)?.name;
  const unknown = !name || (loading.status === "ready" && !area);
  const colours = useCountryColours(area);
  return (
    <main id="main" tabIndex={-1} className="country outline-none" style={colours}>
      <PageHeader />
      {unknown && <div className="mt-10"><NotFound typed={code} /><Link href={href("/", { list: "" })} className="link mt-3 inline-block">See all countries</Link></div>}
      {!unknown && (
        <header className="country-head" style={{ "--letters": name.length } as CSSProperties}>
          <h1>{name}{area && <span className="sr-only">: {spoken(published(area))} a month at EU-average prices</span>}</h1>
        </header>
      )}
      {!unknown && loading.status === "failed" && <div className="sheet mt-6 max-w-[440px]"><Failed title="The sources didn’t load" retry={retry} /></div>}
      {!unknown && loading.status === "loading" && <p role="status" className="late mt-6">Loading the sources…</p>}
      {area && (
        <Payslip key={code} area={area} areas={areas} from={from} />
      )}
      <SiteFoot />
    </main>
  );
}
