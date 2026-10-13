export type ProspectStatus = "active" | "archived";

export type PresentationVariables = {
  cliente: string;
  industria: string;
  nombre_alianza: string;
  dolor_principal: string;
  tesis: string;
  metricas: [string, string, string, string];
  beneficios_cliente: [string, string, string, string];
  logo_url: string;
};

export type Prospect = {
  id: string;
  cliente: string;
  industria: string | null;
  nombre_alianza: string | null;
  dolor_principal: string | null;
  tesis: string | null;
  metricas: string[];
  beneficios_cliente: string[];
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  notes: string | null;
  logo_url: string | null;
  status: ProspectStatus;
  created_by: string;
};

export function fourStrings(value: unknown): [string, string, string, string] {
  const source = Array.isArray(value) ? value : [];
  return [0, 1, 2, 3].map((index) => {
    const item = source[index];
    return typeof item === "string" ? item : "";
  }) as [string, string, string, string];
}

export function variablesFromProspect(prospect: {
  cliente: string;
  industria: string | null;
  nombre_alianza: string | null;
  dolor_principal: string | null;
  tesis: string | null;
  metricas: unknown;
  beneficios_cliente: unknown;
  logo_url: string | null;
}): PresentationVariables {
  return {
    cliente: prospect.cliente,
    industria: prospect.industria ?? "",
    nombre_alianza: prospect.nombre_alianza ?? "",
    dolor_principal: prospect.dolor_principal ?? "",
    tesis: prospect.tesis ?? "",
    metricas: fourStrings(prospect.metricas),
    beneficios_cliente: fourStrings(prospect.beneficios_cliente),
    logo_url: prospect.logo_url ?? "",
  };
}

export function variablesFromUnknown(value: unknown): PresentationVariables {
  const record =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};

  return {
    cliente: typeof record.cliente === "string" ? record.cliente : "",
    industria: typeof record.industria === "string" ? record.industria : "",
    nombre_alianza: typeof record.nombre_alianza === "string" ? record.nombre_alianza : "",
    dolor_principal:
      typeof record.dolor_principal === "string" ? record.dolor_principal : "",
    tesis: typeof record.tesis === "string" ? record.tesis : "",
    metricas: fourStrings(record.metricas),
    beneficios_cliente: fourStrings(record.beneficios_cliente),
    logo_url: typeof record.logo_url === "string" ? record.logo_url : "",
  };
}
