/** Names the project, because other projects may share this host and with it the storage. */
const KEY = "take-home-map:made-here";
/** The name before the site shared a host. A tab that was open then keeps its changes. */
const OLD_KEY = "made-here";
/** Used only when a private window refuses storage. */
let spare: string[] = [];

function all(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? sessionStorage.getItem(OLD_KEY) ?? "[]") as string[];
  } catch {
    return spare;
  }
}

/** Notes that these changes were made in this tab, so that the page can call the map the reader's own. */
export function remember(changes: string) {
  const made = all();
  if (!changes || made.includes(changes)) return;
  const next = [...made, changes].slice(-200);
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
    sessionStorage.removeItem(OLD_KEY);
  } catch {
    spare = next;
  }
}

export const madeHere = (changes: string) => all().includes(changes);
