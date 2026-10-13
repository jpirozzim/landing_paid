import { readFile } from "fs/promises";
import path from "path";
import type { PresentationVariables } from "@/lib/prospects";

const PLACEHOLDERS = [
  "cliente",
  "industria",
  "nombre_alianza",
  "dolor_principal",
  "tesis",
  "metrica_1",
  "metrica_2",
  "metrica_3",
  "metrica_4",
  "beneficio_1",
  "beneficio_2",
  "beneficio_3",
  "beneficio_4",
  "logo_url",
] as const;

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function applyPresentationVariables(html: string, variables: PresentationVariables) {
  const values: Record<(typeof PLACEHOLDERS)[number], string> = {
    cliente: variables.cliente,
    industria: variables.industria,
    nombre_alianza: variables.nombre_alianza,
    dolor_principal: variables.dolor_principal,
    tesis: variables.tesis,
    metrica_1: variables.metricas[0],
    metrica_2: variables.metricas[1],
    metrica_3: variables.metricas[2],
    metrica_4: variables.metricas[3],
    beneficio_1: variables.beneficios_cliente[0],
    beneficio_2: variables.beneficios_cliente[1],
    beneficio_3: variables.beneficios_cliente[2],
    beneficio_4: variables.beneficios_cliente[3],
    logo_url: variables.logo_url.trim(),
  };

  let output = html;
  if (!variables.logo_url.trim()) {
    output = output.replaceAll(
      '<img class="cover-client-logo" src="{{logo_url}}" alt="{{cliente}}">',
      "",
    );
    output = output.replaceAll(
      '<img class="close-logo" src="{{logo_url}}" alt="{{cliente}}">',
      "",
    );
  }

  for (const key of PLACEHOLDERS) {
    output = output.replaceAll(`{{${key}}}`, escapeHtml(values[key] ?? ""));
  }
  return output;
}

export async function readPresentationTemplate(sourcePath: string) {
  const normalized = sourcePath.replaceAll("\\", "/");
  if (!normalized.startsWith("presentation-templates/") || normalized.includes("..")) {
    return null;
  }

  const root = path.resolve(process.cwd(), "presentation-templates");
  const absolute = path.resolve(process.cwd(), normalized);
  const relative = path.relative(root, absolute);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return null;
  }

  try {
    return await readFile(absolute, "utf8");
  } catch (error) {
    console.error("template read failed", absolute, error);
    return null;
  }
}
