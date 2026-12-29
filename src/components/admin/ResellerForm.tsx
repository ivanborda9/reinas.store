import { LEVEL_LABELS, RESELLER_LEVELS } from "@/lib/levels";

type ResellerFormValues = {
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  code: string;
  level: string;
};

export function ResellerForm({
  action,
  initial,
  submitLabel,
  errorMessage,
  hasPassword,
}: {
  action: (formData: FormData) => void;
  initial?: ResellerFormValues;
  submitLabel: string;
  errorMessage?: string;
  hasPassword?: boolean;
}) {
  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      {errorMessage && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errorMessage}</p>
      )}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Nombre</label>
        <input
          name="name"
          required
          defaultValue={initial?.name}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Email (opcional)</label>
          <input
            name="email"
            type="email"
            defaultValue={initial?.email ?? ""}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Teléfono (opcional)</label>
          <input
            name="phone"
            defaultValue={initial?.phone ?? ""}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Localidad (opcional)</label>
        <input
          name="city"
          placeholder="Ej: Rosario, Santa Fe"
          defaultValue={initial?.city ?? ""}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
        <p className="mt-1 text-xs text-gray-400">Para organizar los envíos de sus pedidos.</p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Código de revendedora</label>
        <input
          name="code"
          required
          placeholder="Ej: ANA10"
          defaultValue={initial?.code}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 uppercase"
        />
        <p className="mt-1 text-xs text-gray-400">
          Para identificarla en pedidos y reportes.
        </p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="level">
          Nivel
        </label>
        <select
          id="level"
          name="level"
          defaultValue={initial?.level}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2"
        >
          {RESELLER_LEVELS.map((level) => (
            <option key={level} value={level}>
              {LEVEL_LABELS[level]}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Define su comisión en las próximas ventas. Las que ya hizo no cambian.
        </p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {hasPassword ? "Nueva contraseña para su panel (opcional)" : "Contraseña para su panel (opcional)"}
        </label>
        <input
          name="password"
          type="password"
          minLength={6}
          placeholder={hasPassword ? "Dejar vacío para no cambiarla" : "Sin contraseña no puede loguearse"}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
        <p className="mt-1 text-xs text-gray-400">
          No hace falta: con el link de acceso ella crea su usuario y contraseña.
        </p>
      </div>
      <button
        type="submit"
        className="mt-2 rounded-lg bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
      >
        {submitLabel}
      </button>
    </form>
  );
}
