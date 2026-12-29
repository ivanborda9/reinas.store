"use client";

import { useState } from "react";
import {
  deleteTemplate,
  markMessaged,
  saveTemplate,
  type SavedTemplate,
} from "@/app/admin/(dashboard)/revendedoras/mensajes/actions";

export type MessengerReseller = {
  id: string;
  number: string;
  name: string;
  phone: string | null;
  whatsapp: string | null;
  city: string | null;
  code: string;
  accessLink: string;
  storeLink: string;
  active: boolean;
  lastMessageAt: string | null;
};

type Filter = "inactivas" | "activas" | "todas";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "inactivas", label: "Inactivas" },
  { key: "activas", label: "Activas" },
  { key: "todas", label: "Todas" },
];

function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] || "";
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

function fillMessage(body: string, r: MessengerReseller): string {
  const values: Record<string, string> = {
    nombre: firstName(r.name),
    numero: r.number,
    codigo: r.code,
    localidad: r.city || "",
    link_acceso: r.accessLink,
    link_tienda: r.storeLink,
  };
  return body.replace(/\{(nombre|numero|codigo|localidad|link_acceso|link_tienda)\}/g, (_, key: string) => values[key]);
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

export function ResellerMessenger({
  resellers,
  templates: initialTemplates,
  starters,
}: {
  resellers: MessengerReseller[];
  templates: SavedTemplate[];
  /** Mensajes sugeridos: se ofrecen hasta que haya uno guardado con el mismo nombre. */
  starters: { title: string; body: string }[];
}) {
  const initial = initialTemplates[0] ?? starters[0];
  const [templates, setTemplates] = useState(initialTemplates);
  const [templateId, setTemplateId] = useState<string | null>(initialTemplates[0]?.id ?? null);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [filter, setFilter] = useState<Filter>("inactivas");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sentAt, setSentAt] = useState<Record<string, string>>({});

  const [queue, setQueue] = useState<MessengerReseller[] | null>(null);
  const [position, setPosition] = useState(0);
  const [openedCount, setOpenedCount] = useState(0);

  const suggestions = starters.filter((s) => !templates.some((t) => t.title === s.title));
  const visible = resellers.filter(
    (r) => filter === "todas" || r.active === (filter === "activas")
  );
  const selectable = visible.filter((r) => r.whatsapp);
  const allSelected = selectable.length > 0 && selectable.every((r) => selected.has(r.id));
  const chosen = resellers.filter((r) => selected.has(r.id));

  function pickTemplate(t: SavedTemplate | null) {
    setTemplateId(t?.id ?? null);
    setTitle(t?.title ?? "");
    setBody(t?.body ?? "");
    setNotice(null);
  }

  async function save() {
    setSaving(true);
    try {
      const saved = await saveTemplate(templateId, title, body);
      if (!saved) {
        setNotice("Completá el nombre y el mensaje.");
        return;
      }
      setTemplates((prev) =>
        prev.some((t) => t.id === saved.id)
          ? prev.map((t) => (t.id === saved.id ? saved : t))
          : [...prev, saved]
      );
      setTemplateId(saved.id);
      setNotice("Mensaje guardado.");
    } catch {
      setNotice("No se pudo guardar. Probá de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!templateId || !window.confirm(`¿Eliminar el mensaje "${title}"?`)) return;
    try {
      await deleteTemplate(templateId);
      setTemplates((prev) => prev.filter((t) => t.id !== templateId));
      pickTemplate(null);
    } catch {
      setNotice("No se pudo eliminar. Probá de nuevo.");
    }
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      selectable.forEach((r) => (allSelected ? next.delete(r.id) : next.add(r.id)));
      return next;
    });
  }

  function openWhatsapp(r: MessengerReseller) {
    // window.open y no un enlace: al avanzar la cola, el enlace ya apuntaría a la siguiente.
    window.open(
      `https://wa.me/${r.whatsapp}?text=${encodeURIComponent(fillMessage(body, r))}`,
      "_blank",
      "noopener"
    );
    markMessaged(r.id).catch(() => {});
    setSentAt((prev) => ({ ...prev, [r.id]: new Date().toISOString() }));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(r.id);
      return next;
    });
    setOpenedCount((n) => n + 1);
    setPosition((p) => p + 1);
  }

  if (queue) {
    const current = queue[position];
    return (
      <div className="mx-auto max-w-md rounded-xl border border-gray-200 bg-white p-5">
        {current ? (
          <>
            <p className="text-sm text-gray-600">
              {position + 1} de {queue.length}
            </p>
            <p className="mt-1 text-lg font-bold text-gray-900">
              N° {current.number} · {current.name}
            </p>
            <p className="text-sm text-gray-600">
              {current.phone}
              {current.city && ` · ${current.city}`}
            </p>
            <p className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-green-50 p-3 text-sm text-gray-900">
              {fillMessage(body, current)}
            </p>
            <button
              type="button"
              onClick={() => openWhatsapp(current)}
              className="mt-4 w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800"
            >
              Abrir WhatsApp de {firstName(current.name)}
            </button>
            <p className="mt-2 text-center text-xs text-gray-600">
              Tocá enviar en WhatsApp y volvé acá para seguir con la próxima.
            </p>
            <div className="mt-4 flex justify-between text-sm font-medium">
              <button type="button" onClick={() => setQueue(null)} className="py-2 text-gray-700 hover:underline">
                Volver a la lista
              </button>
              <button
                type="button"
                onClick={() => setPosition((p) => p + 1)}
                className="py-2 text-gray-700 hover:underline"
              >
                Saltear
              </button>
            </div>
          </>
        ) : (
          <div className="py-4 text-center">
            <p className="text-lg font-bold text-gray-900">Terminaste la lista</p>
            <p className="mt-1 text-sm text-gray-600">
              Abriste {openedCount} de {queue.length} chats.
            </p>
            <button
              type="button"
              onClick={() => setQueue(null)}
              className="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Volver a la lista
            </button>
          </div>
        )}
      </div>
    );
  }

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium ${
      on ? "border-gray-900 bg-gray-900 text-white" : "border-gray-300 text-gray-700 hover:bg-gray-50"
    }`;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 font-bold text-gray-900">1. Elegí el mensaje</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          {templates.map((t) => (
            <button key={t.id} type="button" onClick={() => pickTemplate(t)} className={chip(t.id === templateId)}>
              {t.title}
            </button>
          ))}
          {suggestions.map((s) => (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                pickTemplate(null);
                setTitle(s.title);
                setBody(s.body);
              }}
              className={chip(templateId === null && title === s.title)}
            >
              {s.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => pickTemplate(null)}
            className={chip(templateId === null && !suggestions.some((s) => s.title === title))}
          >
            + Nuevo mensaje
          </button>
        </div>
        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="template-title">
          Nombre del mensaje
        </label>
        <input
          id="template-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2"
        />
        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="template-body">
          Texto
        </label>
        <textarea
          id="template-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
        <p className="mt-1 text-xs text-gray-600">
          Se completan solos: {"{nombre}"}, {"{numero}"}, {"{codigo}"}, {"{localidad}"},{" "}
          {"{link_acceso}"} (para crear su usuario) y {"{link_tienda}"}.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {saving ? "Guardando…" : "Guardar mensaje"}
          </button>
          {templateId && (
            <button type="button" onClick={remove} className="text-sm text-red-600 hover:underline">
              Eliminar
            </button>
          )}
          {notice && (
            <span role="status" className="text-sm text-gray-700">
              {notice}
            </span>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 font-bold text-gray-900">2. Elegí a quiénes</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={chip(f.key === filter)}>
              {f.label}
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="py-4 text-sm text-gray-600">No hay revendedoras en este grupo.</p>
        ) : (
          <>
            <label className="flex cursor-pointer items-center gap-3 border-b border-gray-200 py-3 text-sm font-semibold text-gray-900">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-5 w-5" />
              Seleccionar todas ({selectable.length})
            </label>
            <ul className="divide-y divide-gray-100">
              {visible.map((r) => {
                const last = sentAt[r.id] ?? r.lastMessageAt;
                return (
                  <li key={r.id}>
                    <label className="flex cursor-pointer items-center gap-3 py-3 text-sm">
                      <input
                        type="checkbox"
                        checked={selected.has(r.id)}
                        disabled={!r.whatsapp}
                        onChange={() => toggle(r.id)}
                        className="h-5 w-5 flex-shrink-0"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-gray-900">
                          {r.number} · {r.name}
                        </span>
                        <span className="block text-gray-600">
                          {r.phone || "Sin teléfono"}
                          {r.city && ` · ${r.city}`}
                        </span>
                        {!r.whatsapp && (
                          <span className="block text-red-600">
                            Revisá el número: tiene que llevar característica
                          </span>
                        )}
                      </span>
                      {last && <span className="flex-shrink-0 text-xs text-gray-600">Escrita el {formatDay(last)}</span>}
                    </label>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <div className="sticky bottom-0 -mx-4 border-t border-gray-200 bg-white px-4 py-3">
        <button
          type="button"
          disabled={chosen.length === 0 || !body.trim()}
          onClick={() => {
            setQueue(chosen);
            setPosition(0);
            setOpenedCount(0);
          }}
          className="w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:bg-gray-300 disabled:text-gray-600"
        >
          {chosen.length === 0 ? "Seleccioná al menos una" : `Empezar a enviar (${chosen.length})`}
        </button>
      </div>
    </div>
  );
}
