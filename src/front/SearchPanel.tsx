import { useState } from "react";
import { listNumber } from "../lib/format.ts";
import type { Ranked } from "../lib/rank.ts";
import { fold, matches } from "../lib/search.ts";
import { ATLAS } from "../map/atlas.ts";
import { CountryList } from "../parts/CountryList.tsx";
import { NotFound } from "../parts/NotFound.tsx";
import { go } from "../state/route.ts";

interface Props {
  /** Left out while the figures load. The names are already known. */
  rows?: Ranked[];
  href: (code: string) => string;
}

const byName = [...ATLAS].sort((a, b) => a.name.localeCompare(b.name));

export function SearchPanel({ rows, href }: Props) {
  const [typed, setTyped] = useState("");
  const shown = (rows ?? []).filter((r) => matches(r.area.code, r.area.name, typed));
  const names = byName.filter((a) => matches(a.code, a.name, typed));
  const first = shown.find((r) => fold(r.area.name).startsWith(fold(typed))) ?? shown[0];
  return (
    <>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed.trim() && first) go(href(first.area.code));
        }}
      >
        <label htmlFor="country" className="block text-small font-semibold">Find a country</label>
        <input
          id="country"
          name="country"
          type="search"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="For example, Portugal"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className="mt-1 h-12 w-full rounded-[3px] border border-edge bg-white px-3 placeholder:text-muted"
        />
      </form>
      <p className="sr-only" aria-live="polite">{typed && rows && countLine(shown)}</p>
      <div className="mt-4">
        {rows && shown.length > 0 && <CountryList rows={shown} href={href} />}
        {!rows && <Names list={names.map((a) => a.name)} />}
        {names.length === 0 && <NotFound typed={typed.trim()} clear={() => setTyped("")} />}
      </div>
    </>
  );
}

function countLine(rows: Ranked[]) {
  const [one] = rows;
  if (!one) return "";
  return rows.length === 1 ? `${one.area.name}, ${listNumber(one.figure)} euros a month` : `${rows.length} countries`;
}

const Names = ({ list }: { list: string[] }) => (
  <div className="late">
    {list.length > 0 && <p className="mb-2 text-muted" role="status">Loading figures…</p>}
    <ul>
      {list.map((n) => <li key={n} className="flex min-h-11 items-center border-t border-hair wide:min-h-[33px]">{n}</li>)}
    </ul>
  </div>
);
