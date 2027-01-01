import { useEffect, useState } from "react";
import { copy } from "./copy.ts";

/** Copies the address of the reader's map, or shows it when the browser refuses to copy. */
export function CopyLink({ href, className = "" }: { href: string; className?: string }) {
  const [state, setState] = useState<"ready" | "copied" | "refused">("ready");
  const address = location.origin + href;
  useEffect(() => setState("ready"), [address]);
  useEffect(() => {
    if (state !== "copied") return;
    const t = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(t);
  }, [state]);
  return (
    <div className={`${state === "refused" ? "w-full" : ""} ${className}`}>
      <button type="button" className="link py-1.5 font-semibold text-pen" onClick={async () => setState((await copy(address)) ? "copied" : "refused")}>
        {state === "copied" ? "Link copied" : "Copy link"}
      </button>
      <span className="sr-only" aria-live="polite">{state === "copied" && "Link copied"}</span>
      {state === "refused" && (
        <label className="mb-2 block">
          <span className="text-small">Your browser didn’t copy it. Select the link and copy it yourself.</span>
          <input readOnly value={address} onFocus={(e) => e.target.select()} className="mt-1 h-11 w-full rounded-[3px] border border-pen bg-white px-3 text-body" />
        </label>
      )}
    </div>
  );
}
