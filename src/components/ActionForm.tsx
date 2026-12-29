"use client";

import { useFormState } from "react-dom";

export type ActionResult = { error: string | null };

/** Formulario que muestra el error de la acción sin borrar lo que la persona ya escribió. */
export function ActionForm({
  action,
  className,
  children,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction] = useFormState(action, { error: null });
  return (
    <form action={formAction} className={className}>
      {children}
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
