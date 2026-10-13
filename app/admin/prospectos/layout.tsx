import type { Metadata } from "next";
import { AdminShell } from "@/app/admin/admin-shell";
import { LoginForm } from "@/app/admin/login-form";
import { getAuthUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Prospectos · PAID",
};

export default async function ProspectosLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getAuthUser();
  if (!user) {
    return <LoginForm />;
  }

  return <AdminShell email={user.email ?? "Cuenta"}>{children}</AdminShell>;
}
