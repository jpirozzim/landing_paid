import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PAID · Admin",
  description: "Panel de administración de PAID",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-dvh font-sans">{children}</div>;
}
