"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/admin/actions";

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const showLabels = mobileOpen || !collapsed;
  const sectionTitle = pathname.startsWith("/admin/prospectos") ? "Prospectos" : "Home";
  const items = [
    { href: "/admin", label: "Home", icon: "home", active: pathname === "/admin" },
    {
      href: "/admin/prospectos",
      label: "Prospectos",
      icon: "prospects",
      active: pathname.startsWith("/admin/prospectos"),
    },
  ] as const;

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("paid-admin-sidebar") === "1");
  }, []);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem("paid-admin-sidebar", next ? "1" : "0");
      return next;
    });
  }

  return (
    <div className="flex min-h-dvh bg-[#fdf8f3] text-[#0b0f3d]">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-[#0b0f3d]/40 md:hidden"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex h-dvh w-64 flex-col overflow-hidden bg-[#0b0f3d] text-white transition-[width,transform] duration-200 ease-out md:sticky md:top-0 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-[76px]" : "md:w-64"}`}
      >
        <div className={`flex h-16 shrink-0 items-center ${showLabels ? "justify-between px-4" : "justify-center px-2"}`}>
          {showLabels ? (
            <span className="text-2xl font-extrabold tracking-tight text-[#ff6d1f]">PAID</span>
          ) : (
            <span className="sr-only">PAID</span>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expandir menú" : "Colapsar menú"}
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 md:inline-flex"
          >
            <PanelIcon collapsed={collapsed} />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 md:hidden"
          >
            <CloseIcon />
          </button>
        </div>

        <nav aria-label="Principal" className="flex flex-1 flex-col gap-1 px-3">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              title={item.label}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                item.active ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/5"
              } ${showLabels ? "" : "justify-center px-0"}`}
            >
              {item.icon === "home" ? <HomeIcon /> : <ProspectsIcon />}
              <span className={showLabels ? "" : "sr-only"}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          {showLabels ? (
            <p className="truncate px-2 pb-2 text-xs text-white/60" title={email}>
              {email}
            </p>
          ) : null}
          <form action={logout}>
            <button
              type="submit"
              title="Salir"
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/85 hover:bg-white/10 ${
                showLabels ? "" : "justify-center px-0"
              }`}
            >
              <LogoutIcon />
              <span className={showLabels ? "" : "sr-only"}>Salir</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-[#eadfd4] bg-[#fdf8f3] px-4 md:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#0b0f3d] hover:bg-[#fde7d6] md:hidden"
          >
            <MenuIcon />
          </button>
          <h1 className="text-lg font-extrabold tracking-tight">{sectionTitle}</h1>
          <p className="ml-auto hidden truncate text-sm text-[#6d7392] sm:block">{email}</p>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}

function ProspectsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16.5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3.5 19.5v-1.2A3.8 3.8 0 0 1 7.3 14.5h1.4A3.8 3.8 0 0 1 12.5 18.3V19.5M14 19.5v-.8a3.2 3.2 0 0 1 2.4-3.1h.2a3.2 3.2 0 0 1 3.2 3.2v.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        d="M10 7V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M4 12h11M11 8l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M6 6l12 12M18 6 6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PanelIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="15"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d={collapsed ? "M10 8l4 4-4 4" : "M14 8l-4 4 4 4"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
