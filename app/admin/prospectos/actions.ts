"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { variablesFromProspect } from "@/lib/prospects";
import { createClient } from "@/lib/supabase/server";

export type ProspectFormState = {
  error?: string;
};

const statuses = new Set(["active", "archived"]);
const logoTypes: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};
const maxLogoBytes = 2 * 1024 * 1024;

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function four(formData: FormData, name: string) {
  return [0, 1, 2, 3].map((index) => text(formData, `${name}_${index}`));
}

function logoFile(formData: FormData) {
  const value = formData.get("logo");
  if (!value || typeof value === "string" || value.size === 0) return null;
  return value;
}

async function storeLogo(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  prospectId: string,
  file: File,
) {
  const extension = logoTypes[file.type];
  if (!extension) return { error: "El logo debe ser PNG, JPG, WEBP o SVG." };
  if (file.size > maxLogoBytes) return { error: "El logo no puede superar 2 MB." };

  const objectPath = `${userId}/${prospectId}/logo.${extension}`;
  const { error } = await supabase.storage.from("prospect-logos").upload(objectPath, file, {
    contentType: file.type,
    upsert: true,
  });
  if (error) return { error: "No se pudo subir el logo." };

  const leftovers = Object.values(logoTypes)
    .filter((item) => item !== extension)
    .map((item) => `${userId}/${prospectId}/logo.${item}`);
  if (leftovers.length > 0) {
    await supabase.storage.from("prospect-logos").remove(leftovers);
  }

  const { data } = supabase.storage.from("prospect-logos").getPublicUrl(objectPath);
  return { url: `${data.publicUrl}?v=${Date.now()}` };
}

function permissionMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("row-level security") || normalized.includes("permission")) {
    return "No tienes permiso para modificar este registro.";
  }
  return "No se pudo guardar. Intenta de nuevo.";
}

export async function saveProspect(
  _state: ProspectFormState,
  formData: FormData,
): Promise<ProspectFormState> {
  const user = await getAuthUser();
  if (!user) redirect("/admin");

  const cliente = text(formData, "cliente");
  if (!cliente) return { error: "El cliente es obligatorio." };

  const status = text(formData, "status");
  if (!statuses.has(status)) return { error: "El estado no es válido." };

  const logo = logoFile(formData);
  if (logo && !logoTypes[logo.type]) return { error: "El logo debe ser PNG, JPG, WEBP o SVG." };
  if (logo && logo.size > maxLogoBytes) return { error: "El logo no puede superar 2 MB." };

  const payload = {
    cliente,
    industria: text(formData, "industria") || null,
    nombre_alianza: text(formData, "nombre_alianza") || null,
    dolor_principal: text(formData, "dolor_principal") || null,
    tesis: text(formData, "tesis") || null,
    metricas: four(formData, "metrica"),
    beneficios_cliente: four(formData, "beneficio"),
    contact_name: text(formData, "contact_name") || null,
    email: text(formData, "email") || null,
    phone: text(formData, "phone") || null,
    website: text(formData, "website") || null,
    notes: text(formData, "notes") || null,
    status,
  };

  const supabase = await createClient();
  const id = text(formData, "id");

  if (id) {
    const { error } = await supabase.from("prospects").update(payload).eq("id", id);
    if (error) return { error: permissionMessage(error.message) };
    if (logo) {
      const stored = await storeLogo(supabase, user.id, id, logo);
      if ("error" in stored) return stored;
      const { error: logoError } = await supabase
        .from("prospects")
        .update({ logo_url: stored.url })
        .eq("id", id);
      if (logoError) return { error: permissionMessage(logoError.message) };
    }
    revalidatePath("/admin/prospectos");
    revalidatePath(`/admin/prospectos/${id}`);
    redirect(`/admin/prospectos/${id}`);
  }

  const { data, error } = await supabase
    .from("prospects")
    .insert({ ...payload, created_by: user.id })
    .select("id")
    .single();

  if (error || !data) return { error: permissionMessage(error?.message ?? "") };

  if (logo) {
    const stored = await storeLogo(supabase, user.id, data.id, logo);
    if ("error" in stored) {
      revalidatePath("/admin/prospectos");
      redirect(`/admin/prospectos/${data.id}?error=logo`);
    }
    const { error: logoError } = await supabase
      .from("prospects")
      .update({ logo_url: stored.url })
      .eq("id", data.id);
    if (logoError) return { error: permissionMessage(logoError.message) };
  }

  revalidatePath("/admin/prospectos");
  redirect(`/admin/prospectos/${data.id}`);
}

export async function assignTemplate(
  _state: ProspectFormState,
  formData: FormData,
): Promise<ProspectFormState> {
  const user = await getAuthUser();
  if (!user) redirect("/admin");

  const prospectId = text(formData, "prospect_id");
  const templateId = text(formData, "template_id");
  if (!prospectId || !templateId) return { error: "Elige un template." };

  const supabase = await createClient();
  const [{ data: prospect, error: prospectError }, { data: template, error: templateError }] =
    await Promise.all([
      supabase
        .from("prospects")
        .select(
          "id, cliente, industria, nombre_alianza, dolor_principal, tesis, metricas, beneficios_cliente, logo_url",
        )
        .eq("id", prospectId)
        .maybeSingle(),
      supabase.from("presentation_templates").select("id, name").eq("id", templateId).maybeSingle(),
    ]);

  if (prospectError || templateError || !prospect || !template) {
    return { error: "No se encontró el prospecto o el template." };
  }

  const variables = variablesFromProspect(prospect);
  const title = `PAID × ${prospect.cliente}`;
  const { data: existing } = await supabase
    .from("prospect_presentations")
    .select("id, created_by")
    .eq("prospect_id", prospect.id)
    .eq("template_id", template.id)
    .maybeSingle();

  const { error } = existing
    ? await supabase
        .from("prospect_presentations")
        .update({ title, variables })
        .eq("id", existing.id)
    : await supabase.from("prospect_presentations").insert({
        prospect_id: prospect.id,
        template_id: template.id,
        title,
        variables,
        created_by: user.id,
      });

  if (error) return { error: permissionMessage(error.message) };

  revalidatePath("/admin/prospectos");
  revalidatePath(`/admin/prospectos/${prospect.id}`);
  redirect(`/admin/prospectos/${prospect.id}`);
}
