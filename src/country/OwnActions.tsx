import { CopyLink } from "../parts/CopyLink.tsx";
import { Link } from "../parts/Link.tsx";
import { useSite } from "../state/site.tsx";

/** Who sees a change, and what its reader can do with it. */
export function OwnActions({ code, remove }: { code: string; remove: () => void }) {
  const { mine, href } = useSite();
  return (
    <div className="mt-3">
      <p>{mine ? "Only you and people with your link see this." : "This is a reader’s version. The published map hasn’t changed."}</p>
      <div className="mt-1 flex flex-wrap items-start gap-x-6">
        <Link href={href("/")} className="link py-1.5">See {mine ? "your" : "the reader’s"} map</Link>
        <CopyLink href={href("/")} />
        {mine && <Link href={href(`/country/${code}/send`)} className="link py-1.5">Send it to us</Link>}
        <button type="button" className="link py-1.5" onClick={remove}>Remove {mine ? "your" : "this"} version</button>
      </div>
    </div>
  );
}

/** After a change is removed, the way to have it back. */
export const Removed = ({ mine, back }: { mine: boolean; back: () => void }) => (
  <p role="status" className="mt-4">
    {mine ? "Your" : "The reader’s"} version is removed. <button type="button" className="link" onClick={back}>Put it back</button>
  </p>
);
