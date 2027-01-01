import type { InputHTMLAttributes } from "react";

interface Props extends Pick<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode" | "autoComplete" | "autoCapitalize" | "placeholder" | "spellCheck" | "required"> {
  name: string;
  label: string;
  hint?: string;
  /** Several lines to write in. */
  long?: boolean;
  value: string;
  onType: (text: string) => void;
  error: string | undefined;
}

/** One question of the form, with its help above the field and its problem below it. */
export function Line({ name, label, hint, long, value, onType, error, required, ...rest }: Props) {
  const notes = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  const same = {
    id: `send-${name}`,
    name,
    value,
    required,
    "aria-invalid": Boolean(error),
    "aria-describedby": notes || undefined,
    className: `send-field ${error ? "border-2 border-alarm" : "border border-edge"}`,
  };
  return (
    <div>
      <label htmlFor={same.id} className="block font-semibold">{label}</label>
      {hint && <p id={`${name}-hint`}>{hint}</p>}
      {long ? <textarea rows={5} {...same} onChange={(e) => onType(e.target.value)} /> : <input {...rest} {...same} onChange={(e) => onType(e.target.value)} />}
      {error && <p id={`${name}-error`} className="mt-1 font-semibold text-alarm">{error}</p>}
    </div>
  );
}
