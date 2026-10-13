import { AdminShell } from "@/app/admin/admin-shell";
import { LoginForm } from "@/app/admin/login-form";
import { getAuthUser } from "@/lib/auth";

export default async function AdminPage() {
  const user = await getAuthUser();

  if (!user) {
    return <LoginForm />;
  }

  const email = user.email ?? "Cuenta";

  return (
    <AdminShell email={email}>
      <section className="mx-auto max-w-5xl">
        <p className="text-xs font-bold tracking-[0.18em] text-[#f4510a] uppercase">
          Inicio
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Bienvenido</h2>
        <p className="mt-2 max-w-xl text-[#3f4668]">
          Este es el home del panel. La sesión está activa para {email}.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-[#eadfd4] bg-white p-5 shadow-[0_12px_30px_-22px_rgba(11,15,61,0.45)]">
            <p className="text-sm text-[#6d7392]">Cuenta</p>
            <p className="mt-1 font-semibold break-all">{email}</p>
          </article>
          <article className="rounded-2xl border border-[#eadfd4] bg-white p-5 shadow-[0_12px_30px_-22px_rgba(11,15,61,0.45)]">
            <p className="text-sm text-[#6d7392]">Estado</p>
            <p className="mt-1 font-semibold">Sesión activa</p>
          </article>
        </div>
      </section>
    </AdminShell>
  );
}
