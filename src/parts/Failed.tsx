import { useSite } from "../state/site.tsx";
import { inkButton } from "./buttons.ts";

export function Failed({ title, retry }: { title: string; retry: () => void }) {
  const { linkHasChanges } = useSite();
  return (
    <div role="alert">
      <h2 className="text-large">{title}</h2>
      <p className="mt-1.5">Check your connection, then try again.{linkHasChanges && " The changes to this map are safe in its link."}</p>
      <button type="button" onClick={retry} className={`${inkButton} mt-4 w-full max-w-[320px]`}>Try again</button>
    </div>
  );
}
