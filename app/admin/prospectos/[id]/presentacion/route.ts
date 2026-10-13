import { NextResponse, type NextRequest } from "next/server";
import { applyPresentationVariables, readPresentationTemplate } from "@/lib/presentation-template";
import { variablesFromUnknown } from "@/lib/prospects";
import { createClient } from "@/lib/supabase/server";

type TemplateRelation = { source_path: string } | { source_path: string }[] | null;

type PresentationRow = {
  variables: unknown;
  template_id?: string;
  presentation_templates: TemplateRelation;
};

function sourcePathFrom(relation: TemplateRelation) {
  if (!relation) return null;
  if (Array.isArray(relation)) return relation[0]?.source_path ?? null;
  return relation.source_path;
}

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const presentationId =
    request.nextUrl.searchParams.get("presentation") ??
    new URL(request.url).searchParams.get("presentation");

  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  const { id } = await params;
  if (!presentationId) {
    return new Response("Presentación no encontrada", { status: 404 });
  }

  const embedded = await supabase
    .from("prospect_presentations")
    .select("variables, template_id, presentation_templates(source_path)")
    .eq("id", presentationId)
    .eq("prospect_id", id)
    .maybeSingle();

  let presentation = embedded.data as unknown as PresentationRow | null;
  if (embedded.error || !presentation) {
    const plain = await supabase
      .from("prospect_presentations")
      .select("variables, template_id")
      .eq("id", presentationId)
      .eq("prospect_id", id)
      .maybeSingle();
    console.error("presentation query", embedded.error, plain.error);
    presentation = plain.data as unknown as PresentationRow | null;
  }

  let sourcePath = sourcePathFrom(presentation?.presentation_templates ?? null);
  if (presentation && !sourcePath && presentation.template_id) {
    const templateRow = await supabase
      .from("presentation_templates")
      .select("source_path")
      .eq("id", presentation.template_id)
      .maybeSingle();
    if (templateRow.error) console.error("template query", templateRow.error);
    sourcePath = templateRow.data?.source_path ?? null;
  }

  if (!presentation || !sourcePath) {
    console.error("presentation miss", {
      id,
      presentationId,
      sourcePath,
      hasRow: Boolean(presentation),
    });
    return new Response("Presentación no encontrada", { status: 404 });
  }

  const template = await readPresentationTemplate(sourcePath);
  if (!template) {
    console.error("template file miss", sourcePath);
    return new Response("Presentación no encontrada", { status: 404 });
  }

  const variables = variablesFromUnknown(presentation.variables);
  const { data: prospect } = await supabase
    .from("prospects")
    .select("logo_url")
    .eq("id", id)
    .maybeSingle();
  if (typeof prospect?.logo_url === "string") variables.logo_url = prospect.logo_url;

  const html = applyPresentationVariables(template, variables);

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
