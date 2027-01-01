import { useEffect } from "react";
import { CreditsPage } from "./about/CreditsPage.tsx";
import { PrivacyPage } from "./about/PrivacyPage.tsx";
import { CountryPage } from "./country/CountryPage.tsx";
import { FrontPage } from "./front/FrontPage.tsx";
import { HowPage } from "./how/HowPage.tsx";
import { outline } from "./map/atlas.ts";
import { SITE } from "./lib/name.ts";
import { SendPage } from "./send/SendPage.tsx";
import { Link } from "./parts/Link.tsx";
import { noteOpened } from "./state/opened.ts";
import type { Route } from "./state/route.ts";
import { useSite } from "./state/site.tsx";

const TITLES = { how: "How we check", credits: "Credits", privacy: "Privacy", missing: "Page not found" };

function titleOf(route: Route): string {
  if (route.page === "country") return `${outline(route.code)?.name ?? "Not on the map"} · ${SITE}`;
  if (route.page === "send") return `Send us a figure · ${outline(route.code)?.name ?? "Not on the map"} · ${SITE}`;
  if (route.page === "map") return SITE;
  return `${TITLES[route.page]} · ${SITE}`;
}

/** Lets a keyboard reader pass the links at the top. */
const Skip = () => <a href="#main" onClick={(e) => { e.preventDefault(); document.querySelector("main")?.focus(); }} className="sr-only z-30 bg-white px-4 py-3 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2">Skip to the main part</a>;

export function App() {
  return <><Skip /><Page /></>;
}

function Page() {
  const { route, href } = useSite();
  const title = titleOf(route);
  useEffect(() => {
    document.title = title;
  }, [title]);
  const opened = route.page === "country" || (route.page === "map" && Boolean(route.pick));
  useEffect(() => {
    if (opened) noteOpened();
  }, [opened]);
  if (route.page === "map") return <FrontPage />;
  if (route.page === "country") return <CountryPage code={route.code} from={route.change} />;
  if (route.page === "send") return <SendPage code={route.code} />;
  if (route.page === "how") return <HowPage />;
  if (route.page === "credits") return <CreditsPage />;
  if (route.page === "privacy") return <PrivacyPage />;
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-[560px] px-4 py-16">
      <h1 className="text-title">This page doesn’t exist</h1>
      <p className="mt-2">Check the address, or start from the map.</p>
      <Link href={href("/")} className="link mt-4 inline-block py-1">See the map</Link>
    </main>
  );
}
