import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Kâğıt form alanı: stüdyodaki müşteri formu gibi, etiket üstte, yazı çizginin üstünde.
 * Yalnızca .paper yüzey üstünde kullanılır.
 */
export function Field({
  label,
  hint,
  error,
  className,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; error?: string }) {
  const id = useId();
  const hintId = `${id}-ipucu`;
  const errorId = `${id}-hata`;
  return (
    <div className={className}>
      <label htmlFor={id} className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">
        {label}
        {input.required ? null : <span className="ml-1.5 tracking-normal normal-case text-murekkep/50">(isteğe bağlı)</span>}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(hint && hintId, error && errorId) || undefined}
        className="mt-1 block h-11 w-full rounded-none border-0 border-b-2 border-murekkep/30 bg-transparent px-0 text-lg text-murekkep transition-colors placeholder:text-murekkep/35 hover:border-murekkep/55 focus:border-stencil focus:bg-stencil/[0.06] focus-visible:outline-none aria-invalid:border-pas-koyu"
        {...input}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-sm text-murekkep/65">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-pas-koyu">
          {error}
        </p>
      )}
    </div>
  );
}

/** Kâğıt üstünde onay kutusu. Etiket tıklanabilir, odak halkası kutuda. */
export function CheckField({
  children,
  className,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { children: ReactNode }) {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-[2px] border-2 border-murekkep/50 bg-transparent bg-center bg-no-repeat transition-colors checked:border-murekkep checked:bg-murekkep checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%20fill=%22none%22%20stroke=%22%23d9d3c5%22%20stroke-width=%222.2%22%3E%3Cpath%20d=%22M3.5%208.5l3%203%206-7%22/%3E%3C/svg%3E')] hover:border-murekkep"
        {...input}
      />
      <label htmlFor={id} className="cursor-pointer text-[0.95rem] leading-snug text-murekkep/85">
        {children}
      </label>
    </div>
  );
}

/** Formun üstündeki hata/bilgi kutusu. role="alert" ile ekran okuyucuya duyurulur. */
export function FormNotice({ tone = "error", children }: { tone?: "error" | "ok"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "border-l-4 px-4 py-3 text-[0.95rem]",
        tone === "error" ? "border-pas-koyu bg-pas/10 text-pas-koyu" : "border-stencil bg-stencil/10 text-murekkep"
      )}
    >
      {children}
    </div>
  );
}

/** Kâğıt üstünde çok satırlı alan: defter çizgili. */
export function TextAreaField({
  label,
  hint,
  error,
  className,
  ...input
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: ReactNode; error?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">
        {label}
        {input.required ? null : <span className="ml-1.5 tracking-normal normal-case text-murekkep/50">(isteğe bağlı)</span>}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-hata` : hint ? `${id}-ipucu` : undefined}
        className="mt-2 block w-full resize-y rounded-none border-0 border-b-2 border-murekkep/30 bg-transparent bg-[linear-gradient(transparent_calc(2rem-1px),rgb(14_13_11/0.14)_calc(2rem-1px))] bg-[length:100%_2rem] bg-local px-0 text-lg leading-8 text-murekkep placeholder:text-murekkep/35 focus:border-stencil focus-visible:outline-none aria-invalid:border-pas-koyu"
        {...input}
      />
      {hint && !error && (
        <p id={`${id}-ipucu`} className="mt-1.5 text-sm text-murekkep/65">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-hata`} className="mt-1.5 text-sm font-medium text-pas-koyu">
          {error}
        </p>
      )}
    </div>
  );
}
