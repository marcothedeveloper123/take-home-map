import { Failed } from "../parts/Failed.tsx";
import { useSite } from "../state/site.tsx";
import { AboutPage } from "./AboutPage.tsx";
import { CREDITS, type Office } from "./credits.ts";
import { OfficeCredit } from "./OfficeCredit.tsx";
import { Words } from "./Words.tsx";

/** Whose figures, outlines and fonts these are. The words are in data/credits.json. */
export function CreditsPage() {
  const { loading, retry } = useSite();
  const areas = loading.status === "ready" ? loading.areas : undefined;
  const list = (offices: Office[]) => (
    <ul className="mt-3 gap-x-12 pane:columns-2">{offices.map((o) => <OfficeCredit key={o.name} office={o} areas={areas} />)}</ul>
  );
  return (
    <AboutPage title="Credits">
      <p className="mt-1.5 max-w-[62ch]">{CREDITS.opening}</p>
      <p className="mt-2 max-w-[62ch]">{CREDITS.notResponsible} We took the data on {CREDITS.takenOn}.</p>
      {loading.status === "failed" && <div className="mt-6 max-w-[440px] bg-white p-5 shadow-sheet"><Failed title="The links to the sources didn’t load" retry={retry} /></div>}
      <h2 className="mt-8 text-large">Offices and what they ask for</h2>
      {list(CREDITS.offices)}
      <h2 className="mt-8 text-large">Terms we couldn’t confirm</h2>
      {list(CREDITS.unconfirmed)}
      <div className="mt-8 grid gap-x-12 gap-y-6 pane:grid-cols-3">
        {CREDITS.made.map((m) => (
          <section key={m.title}>
            <h2 className="text-large">{m.title}</h2>
            <p className="mt-1"><Words text={m.says} /></p>
          </section>
        ))}
      </div>
    </AboutPage>
  );
}
