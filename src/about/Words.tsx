import { Outside } from "../parts/Link.tsx";
import { outward } from "../state/base.ts";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/** Text with links in it, written as [words](address). An address that starts with / is a file of this site. */
export function Words({ text }: { text: string }) {
  const parts = text.split(LINK);
  // The split gives plain text, the words of a link and its address, in turn.
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    const to = parts[i + 1]!;
    return <Outside key={i} href={to.startsWith("/") ? outward(to) : to}>{part}</Outside>;
  });
}
