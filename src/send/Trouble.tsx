import { ADDRESS } from "../lib/contact.ts";
import type { Outcome } from "./post.ts";

const WORDS: Record<Exclude<Outcome, "sent">, [title: string, next: string]> = {
  offline: ["You’re offline", "Send it again once you’re connected."],
  busy: ["Too many messages at once", "Wait a minute, then send it again."],
  unsure: ["No answer came", "It may have arrived. Sending it again does no harm."],
  failed: ["It wasn’t sent", "Try again in a moment."],
};

/** Why a letter didn't go, and the other way to reach us. */
export function Trouble({ outcome }: { outcome: Exclude<Outcome, "sent"> }) {
  const [title, next] = WORDS[outcome];
  return (
    <div role="alert" className="border-2 border-alarm px-3 py-2">
      <p className="font-semibold text-alarm">{title}</p>
      <p>{next} Everything you typed is still here.{outcome !== "offline" && <> You can also write to <a href={`mailto:${ADDRESS}`} className="link">{ADDRESS}</a>.</>}</p>
    </div>
  );
}
