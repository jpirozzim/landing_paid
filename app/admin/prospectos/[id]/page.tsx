import Link from "next/link";
import { notFound } from "next/navigation";
import { ProspectForm, TemplatePicker } from "@/app/admin/prospectos/prospect-form";
import { getAuthUser } from "@/lib/auth";
import { fourStrings, type Prospect, type ProspectStatus } from "@/lib/prospects";
import { createClient } from "@/lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ProspectRecord = Omit<Prospect, "metricas" | "beneficios_cliente" | "status"> & {
  metricas: unknown;
  beneficios_cliente: unknown;
  status: string;
};

export default async function ProspectoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error: queryError } = await searchParams;
  if (!uuidPattern.test(id)) notFound();

  const user = await getAuthUser();
  if (!user) return null;

  const supabase = await createClient();
  const [{ data: prospect }, { data: templates }, { data: presentations }] = await Promise.all([
    supabase.from("prospects").select("*").eq("id", id).maybeSingle(),
    supabase.from("presentation_templates").select("id, name").order("name"),
    supabase
      .from("prospect_presentations")
      .select("id, template_id, title")
      .eq("prospect_id", id)
      .order("created_at"),
  ]);

  if (!prospect) notFound();

  const record = prospect as ProspectRecord;
  const status: ProspectStatus = record.status === "archived" ? "archived" : "active";
  const formProspect: Prospect = {
    ...record,
    status,
    metricas: fourStrings(record.metricas),
    beneficios_cliente: fourStrings(record.beneficios_cliente),
  };

  return (
    <section className="mx-auto grid max-w-3xl gap-6">
      <div>
        <Link href="/admin/prospectos" className="text-sm font-semibold text-[#f4510a]">
          Volver
        </Link>
        <p className="mt-4 text-xs font-bold tracking-[0.18em] text-[#f4510a] uppercase">Prospectos</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">{formProspect.cliente}</h2>
        {queryError === "logo" ? (
          <p className="mt-3 text-sm font-medium text-[#b42318]" role="alert">
            La ficha se guardó, pero no se pudo subir el logo. Elige el archivo y guarda de nuevo.
          </p>
        ) : null}
      </div>
      <ProspectForm prospect={formProspect} />
      <TemplatePicker
        prospectId={formProspect.id}
        templates={templates ?? []}
        presentations={presentations ?? []}
      />
    </section>
  );
}
