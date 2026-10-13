import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth";

type TemplateRelation = { name: string } | { name: string }[] | null;

type ProspectRow = {
  id: string;
  cliente: string;
  industria: string | null;
  status: "active" | "archived";
  prospect_presentations: { presentation_templates: TemplateRelation }[] | null;
};

function templateName(relation: TemplateRelation) {
  if (!relation) return null;
  if (Array.isArray(relation)) return relation[0]?.name ?? null;
  return relation.name;
}

export default async function ProspectosPage() {
  const user = await getAuthUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("prospects")
    .select("id, cliente, industria, status, prospect_presentations(presentation_templates(name))")
    .order("created_at", { ascending: false });

  const prospects = (data ?? []) as unknown as ProspectRow[];

  return (
    <section className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#f4510a] uppercase">Prospectos</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Empresas</h2>
        </div>
        <Link
          href="/admin/prospectos/nuevo"
          className="inline-flex h-12 items-center rounded-xl bg-linear-to-b from-[#ff7426] to-[#f4530b] px-5 font-semibold text-white shadow-[0_8px_18px_-6px_rgba(244,81,10,0.55)]"
        >
          Nuevo prospecto
        </Link>
      </div>

      {error ? (
        <p className="mt-6 text-sm font-medium text-[#b42318]" role="alert">
          No se pudieron cargar los prospectos.
        </p>
      ) : null}

      {prospects.length === 0 && !error ? (
        <p className="mt-8 rounded-2xl border border-[#eadfd4] bg-white p-6 text-[#3f4668]">
          Todavía no hay prospectos.
        </p>
      ) : (
        <ul className="mt-8 grid gap-3">
          {prospects.map((prospect) => {
            const templates = (prospect.prospect_presentations ?? [])
              .map((item) => templateName(item.presentation_templates))
              .filter((name): name is string => Boolean(name));
            return (
              <li key={prospect.id}>
                <Link
                  href={`/admin/prospectos/${prospect.id}`}
                  className="block rounded-2xl border border-[#eadfd4] bg-white p-5 shadow-[0_12px_30px_-22px_rgba(11,15,61,0.45)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-extrabold tracking-tight">{prospect.cliente}</p>
                      <p className="mt-1 text-sm text-[#6d7392]">
                        {prospect.industria || "Sin industria"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#fde7d6] px-3 py-1 text-xs font-bold tracking-wide text-[#9a3412] uppercase">
                      {prospect.status === "active" ? "Activo" : "Archivado"}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-[#3f4668]">
                    {templates.length > 0 ? templates.join(", ") : "Sin template"}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
