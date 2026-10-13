"use client";

import { useActionState } from "react";
import {
  assignTemplate,
  saveProspect,
  type ProspectFormState,
} from "@/app/admin/prospectos/actions";
import { fourStrings, type Prospect } from "@/lib/prospects";

const initialState: ProspectFormState = {};

const fieldClass =
  "mt-1.5 h-12 w-full rounded-xl border border-[#eadfd4] bg-[#fffaf6] px-3.5 text-base outline-none transition focus:border-[#f4510a] focus:ring-4 focus:ring-[#f4510a]/15";

const buttonClass =
  "inline-flex h-12 items-center justify-center rounded-xl bg-linear-to-b from-[#ff7426] to-[#f4530b] px-5 text-base font-semibold text-white shadow-[0_8px_18px_-6px_rgba(244,81,10,0.55)] disabled:cursor-not-allowed disabled:opacity-70";

export function ProspectForm({ prospect }: { prospect?: Prospect }) {
  const [state, formAction, pending] = useActionState(saveProspect, initialState);
  const metricas = fourStrings(prospect?.metricas);
  const beneficios = fourStrings(prospect?.beneficios_cliente);

  return (
    <form action={formAction} className="grid gap-4 rounded-2xl border border-[#eadfd4] bg-white p-5 sm:p-6">
      {prospect ? <input type="hidden" name="id" value={prospect.id} /> : null}
      <Field label="Cliente" name="cliente" required defaultValue={prospect?.cliente} placeholder="GymPulse" />
      <label className="block text-sm font-semibold" htmlFor="logo">
        Logo del cliente
        <input
          id="logo"
          name="logo"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="mt-1.5 block w-full text-sm text-[#3f4668] file:mr-3 file:rounded-lg file:border-0 file:bg-[#fde7d6] file:px-3 file:py-2 file:font-semibold file:text-[#9a3412]"
        />
      </label>
      <p className="-mt-2 text-sm text-[#6d7392]">PNG, JPG, WEBP o SVG. Hasta 2 MB.</p>
      {prospect?.logo_url ? (
        <img src={prospect.logo_url} alt="" className="h-14 w-auto max-w-full object-contain" />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Industria"
          name="industria"
          defaultValue={prospect?.industria ?? ""}
          placeholder="software de gestión para gimnasios"
        />
        <Field
          label="Nombre de la alianza"
          name="nombre_alianza"
          defaultValue={prospect?.nombre_alianza ?? ""}
          placeholder="GymPulse Recovery powered by PAID"
        />
      </div>
      <Field
        label="Dolor principal"
        name="dolor_principal"
        defaultValue={prospect?.dolor_principal ?? ""}
        placeholder="recuperación de membresías fallidas"
      />
      <label className="block text-sm font-semibold" htmlFor="tesis">
        Tesis
      </label>
      <textarea
        id="tesis"
        name="tesis"
        rows={3}
        defaultValue={prospect?.tesis ?? ""}
        placeholder="GymPulse ya ordena la operación diaria. PAID puede ordenar la recuperación de membresías."
        className="mt-1.5 w-full rounded-xl border border-[#eadfd4] bg-[#fffaf6] px-3.5 py-3 text-base outline-none transition focus:border-[#f4510a] focus:ring-4 focus:ring-[#f4510a]/15"
      />
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold">Métricas</legend>
        {metricas.map((value, index) => (
          <input
            key={index}
            name={`metrica_${index}`}
            defaultValue={value}
            aria-label={`Métrica ${index + 1}`}
            placeholder={metricPlaceholders[index]}
            className={fieldClass}
          />
        ))}
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold">Beneficios para el cliente</legend>
        {beneficios.map((value, index) => (
          <input
            key={index}
            name={`beneficio_${index}`}
            defaultValue={value}
            aria-label={`Beneficio ${index + 1}`}
            placeholder={benefitPlaceholders[index]}
            className={fieldClass}
          />
        ))}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contacto" name="contact_name" defaultValue={prospect?.contact_name ?? ""} />
        <Field label="Email" name="email" type="email" defaultValue={prospect?.email ?? ""} />
        <Field label="Teléfono" name="phone" defaultValue={prospect?.phone ?? ""} />
        <Field label="Web" name="website" defaultValue={prospect?.website ?? ""} />
      </div>
      <label className="block text-sm font-semibold" htmlFor="notes">
        Notas
      </label>
      <textarea
        id="notes"
        name="notes"
        rows={3}
        defaultValue={prospect?.notes ?? ""}
        className="mt-1.5 w-full rounded-xl border border-[#eadfd4] bg-[#fffaf6] px-3.5 py-3 text-base outline-none transition focus:border-[#f4510a] focus:ring-4 focus:ring-[#f4510a]/15"
      />
      <label className="block text-sm font-semibold" htmlFor="status">
        Estado
      </label>
      <select
        id="status"
        name="status"
        defaultValue={prospect?.status ?? "active"}
        className={fieldClass}
      >
        <option value="active">Activo</option>
        <option value="archived">Archivado</option>
      </select>
      {state.error ? (
        <p className="text-sm font-medium text-[#b42318]" role="alert">
          {state.error}
        </p>
      ) : null}
      <div>
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}

export function TemplatePicker({
  prospectId,
  templates,
  presentations,
}: {
  prospectId: string;
  templates: { id: string; name: string }[];
  presentations: { id: string; template_id: string; title: string }[];
}) {
  const [state, formAction, pending] = useActionState(assignTemplate, initialState);

  return (
    <div className="rounded-2xl border border-[#eadfd4] bg-white p-5 sm:p-6">
      <h3 className="text-lg font-extrabold tracking-tight">Presentación</h3>
      <p className="mt-1 text-sm text-[#3f4668]">
        Elige un template. Se arma con los datos guardados de esta ficha.
      </p>
      <form action={formAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="prospect_id" value={prospectId} />
        <label className="block flex-1 text-sm font-semibold" htmlFor="template_id">
          Template
          <select id="template_id" name="template_id" required className={fieldClass} defaultValue="">
            <option value="" disabled>
              Seleccionar
            </option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={pending || templates.length === 0} className={buttonClass}>
          {pending ? "Armando…" : "Armar presentación"}
        </button>
      </form>
      {state.error ? (
        <p className="mt-3 text-sm font-medium text-[#b42318]" role="alert">
          {state.error}
        </p>
      ) : null}
      {presentations.length > 0 ? (
        <ul className="mt-5 grid gap-2">
          {presentations.map((presentation) => (
            <li
              key={presentation.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eadfd4] px-3 py-3"
            >
              <span className="font-semibold">{presentation.title}</span>
              <a
                href={`/admin/prospectos/${prospectId}/presentacion?presentation=${presentation.id}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center rounded-xl border border-[#f8d4bb] bg-white px-4 text-sm font-semibold text-[#0b0f3d]"
              >
                Ver presentación
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block text-sm font-semibold" htmlFor={name}>
      {label}
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className={fieldClass}
      />
    </label>
  );
}

const metricPlaceholders = [
  "+10.000 reservas",
  "+3.500 clases con reservas",
  "+500 socios que ya reservaron",
  "+19.000 notificaciones enviadas",
];

const benefitPlaceholders = [
  "Nueva capa premium de valor",
  "Potencial nueva línea comercial",
  "Mayor retención",
  "Diferenciación frente a softwares generalistas",
];
