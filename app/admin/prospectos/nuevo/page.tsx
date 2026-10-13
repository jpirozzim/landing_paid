import Link from "next/link";
import { ProspectForm } from "@/app/admin/prospectos/prospect-form";
import { getAuthUser } from "@/lib/auth";

export default async function NuevoProspectoPage() {
  const user = await getAuthUser();
  if (!user) return null;
  return (
    <section className="mx-auto max-w-3xl">
      <Link href="/admin/prospectos" className="text-sm font-semibold text-[#f4510a]">
        Volver
      </Link>
      <p className="mt-4 text-xs font-bold tracking-[0.18em] text-[#f4510a] uppercase">Prospectos</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Nuevo prospecto</h2>
      <div className="mt-6">
        <ProspectForm />
      </div>
    </section>
  );
}
