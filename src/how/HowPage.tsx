import type { Kind } from "../lib/types.ts";
import { PRICES } from "../lib/eurostat.ts";
import { Failed } from "../parts/Failed.tsx";
import { DISAGREE_ABOVE } from "../lib/pay.ts";
import { countKinds } from "../lib/rank.ts";
import { Link, Outside } from "../parts/Link.tsx";
import { PageHeader } from "../parts/PageHeader.tsx";
import { SiteFoot } from "../parts/SiteFoot.tsx";
import { useSite } from "../state/site.tsx";
import { MiniMap } from "./MiniMap.tsx";

const LIMIT = `${DISAGREE_ABOVE * 100}%`;

const KINDS: { kind: Kind; example: string; title: string; text: string }[] = [
  { kind: "clear", example: "LV", title: "One clear figure", text: `A recent official median. Where there is a second source, it comes within ${LIMIT}, and the country’s page lists it.` },
  { kind: "disagree", example: "PT", title: "Sources disagree", text: `Two official sources are more than ${LIMIT} apart. We show both, and colour and rank the country by the middle.` },
  { kind: "estimate", example: "IT", title: "Estimate", text: "The newest official median we can use is a few years old. We raise it by pay growth since then and mark it with ~." },
];

const QUESTIONS = [
  ["Is it a median?", "Half earn more and half earn less. We don’t use averages, because a few very high salaries pull an average up."],
  ["Who does it count?", "Full-time staff, or everyone with part-time pay counted as if the person worked full-time. Countries draw the line for full-time differently. Most people think of about 40 hours a week, but the Czech office, for example, counts jobs from 30 hours. Each country’s page says who is left out, such as small firms."],
  ["Which year is it for?", "We want 2025. An older figure is raised by pay growth, and the payslip shows by how much."],
  ["What is taken off or left out?", "We count 13th and 14th salaries. We take off tax and contributions for a single person without children."],
] as const;

export function HowPage() {
  const { loading, retry, href } = useSite();
  const areas = loading.status === "ready" ? loading.areas : undefined;
  const count = areas && countKinds(areas);
  return (
    <main id="main" tabIndex={-1} className="outline-none mx-auto max-w-[1360px] px-4 pb-10 pane:px-10">
      <PageHeader how={false} />
      <h1 className="mt-3 text-title pane:mt-5">How we check</h1>
      <p className="mt-1.5 max-w-[58ch]">Every figure starts from an official median. Open any country to see the source and each step from there to the figure on the map.</p>

      {loading.status === "failed" && <div className="mt-6 max-w-[440px] bg-white p-5 shadow-sheet"><Failed title="The figures didn’t load" retry={retry} /></div>}
      <div className="mt-6 grid gap-6 min-[700px]:grid-cols-3">
        {KINDS.map((k) => (
          <section key={k.kind}>
            <MiniMap code={k.example} areas={areas} />
            <h2 className="mt-3 text-large">
              {k.title}{count && <span className="ml-2.5 text-body font-normal text-muted">{count[k.kind]} countries</span>}
            </h2>
            <p className="mt-0.5">{k.text}</p>
          </section>
        ))}
      </div>

      <div className="mt-9 grid gap-8 min-[1000px]:grid-cols-[1.7fr_1fr] min-[1000px]:gap-12">
        <section aria-labelledby="four" className="self-start bg-white shadow-sheet">
          <div className="min-w-0 flex-1">
            <h2 id="four" className="px-4 py-4 text-large min-[700px]:px-6">Four questions for every source</h2>
            <dl>
              {QUESTIONS.map(([q, a], i) => (
                <div key={q} className={`px-4 py-3.5 min-[700px]:grid min-[700px]:grid-cols-[210px_1fr] min-[700px]:items-center min-[700px]:gap-6 min-[700px]:px-6 min-[700px]:py-4.5 ${i % 2 ? "" : "bg-band"}`}>
                  <dt className="font-semibold">{q}</dt>
                  <dd className="mt-0.5 min-[700px]:mt-0">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <div>
          <h2 className="text-large">How we adjust for prices</h2>
          <p className="mt-2">€1,000 buys more in Romania than in Switzerland. So we divide each country’s pay after tax by its price level, where the EU average is 100. The large figure is what that pay would buy at EU-average prices.</p>
          <p className="mt-2">The levels are <Outside href={PRICES}>Eurostat’s, for what households bought in 2025</Outside>.</p>
          <h2 className="mt-7 text-large">What the map leaves out</h2>
          <p className="mt-2">Prices inside a country. A capital is usually dearer than a village, but each country has one price level. Housing is in it only as a national average.</p>
          <h2 className="mt-7 text-large">When you change a figure</h2>
          <p className="mt-2">Your version stays in the address of the page. Nobody else sees it until you send them the link, and the published map doesn’t change.</p>
          <p className="mt-2">Your figure goes through the same steps as ours: payments a year, pay growth, the exchange rate, tax and prices.</p>
          <p className="mt-2">You can send it to us from the country’s page, and say how you know. Any source helps us. We then look for an official figure behind it, and the map changes only when we find one that passes the four questions.</p>
          <Link href={href("/")} className="link mt-7 inline-block py-1">See the map</Link>
        </div>
      </div>
      <SiteFoot />
    </main>
  );
}
