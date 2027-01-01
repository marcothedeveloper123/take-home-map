import type { ReactNode } from "react";
import type { Area } from "../lib/types.ts";
import { CopyLink } from "../parts/CopyLink.tsx";
import { useSite } from "../state/site.tsx";
import { useUndone } from "./useUndone.ts";

const act = "link -my-1.5 py-1.5";
const changeCount = (n: number) => `${n} ${n === 1 ? "change" : "changes"}`;

/** The few words the map needs only sometimes: what the reader changed, and what went wrong. */
export function Notice({ areas }: { areas?: Area[] }) {
  const { loading, retry, changes, mine, damaged, linkHasChanges, replaceChanges, href } = useSite();
  const undone = useUndone(areas);
  const count = Object.keys(changes).length;

  if (loading.status === "failed")
    return (
      <Words alert>
        The figures didn’t load. Check your connection.{linkHasChanges && " The changes to this map are safe in its link."}{" "}
        <button type="button" className={`${act} font-semibold`} onClick={retry}>Try again</button>
      </Words>
    );
  if (loading.status === "loading") return <div className="late"><Words>Loading figures…</Words></div>;
  if (damaged) return <Words>This link is damaged, so you see the published map. Ask for the link again, and copy all of it.</Words>;
  if (count)
    return (
      <div>
        <Words>
          <span aria-hidden="true" className="swatch mr-2 inline-block h-3.5 w-[26px] bg-pen align-[-2px]" />
          <span className="font-semibold">{mine ? "Your map" : "A reader’s map"}, with {changeCount(count)}.</span>{" "}
          {mine ? "Only you and people with your link see it." : "The published map hasn’t changed."}
        </Words>
        <div className="my-1.5 flex flex-wrap gap-x-5">
          <div className="copy-plate"><CopyLink href={href("/")} /></div>
          <button type="button" className="link py-1.5" onClick={() => replaceChanges({})}>{!mine ? "Published map" : count === 1 ? "Undo" : "Undo all"}</button>
        </div>
      </div>
    );
  if (undone)
    return (
      <Words>
        You see the published map again.{" "}
        <button type="button" className={act} onClick={() => replaceChanges(undone.back, undone.mine)}>Put {undone.mine ? "your" : "the reader’s"} {Object.keys(undone.back).length === 1 ? "change" : "changes"} back</button>
      </Words>
    );
  return null;
}

const Words = ({ children, alert }: { children: ReactNode; alert?: boolean }) => <p role={alert ? "alert" : "status"}>{children}</p>;
