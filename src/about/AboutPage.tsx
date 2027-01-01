import type { ReactNode } from "react";
import { PageHeader } from "../parts/PageHeader.tsx";
import { SiteFoot } from "../parts/SiteFoot.tsx";

/** A page of text about the site. */
export function AboutPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="outline-none mx-auto max-w-[1360px] px-4 pb-10 pane:px-10">
      <PageHeader />
      <h1 className="mt-3 text-title pane:mt-5">{title}</h1>
      {children}
      <SiteFoot />
    </main>
  );
}
