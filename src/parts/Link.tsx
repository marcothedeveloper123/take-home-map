import type { AnchorHTMLAttributes } from "react";
import { go } from "../state/route.ts";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; stay?: boolean };

/** A real link that moves within the site without loading the page again. */
export function Link({ href, stay, onClick, ...rest }: Props) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(href, { stay });
      }}
      {...rest}
    />
  );
}

/** A link to somebody else's page, which opens beside this one. */
export function Outside({ href, children, className = "link" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
