/** Kept in the page's memory and never on the reader's device, so a reload brings the hints back. */
let opened = false;

/** Notes that a country was opened. It does not say which one. */
export function noteOpened() {
  opened = true;
}

export const hasOpened = () => opened;

/** Starts again, as a reload does. */
export function forgetOpened() {
  opened = false;
}
