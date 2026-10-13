"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/app/admin/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#fdf8f3] px-4 py-10 text-[#0b0f3d]">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 text-center">
          <p className="text-[2rem] font-extrabold tracking-tight text-[#f4510a]">
            PAID
          </p>
          <p className="mt-2 text-sm font-medium tracking-[0.16em] text-[#6d7392] uppercase">
            Admin
          </p>
        </div>

        <form
          action={formAction}
          className="rounded-3xl border border-[#eadfd4] bg-white p-7 shadow-[0_20px_50px_-28px_rgba(11,15,61,0.45)]"
        >
          <h1 className="text-2xl font-extrabold tracking-tight">Ingresar</h1>
          <p className="mt-1.5 text-sm text-[#3f4668]">
            Usa tu cuenta para entrar al panel.
          </p>

          <label className="mt-6 block text-sm font-semibold" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5 h-12 w-full rounded-xl border border-[#eadfd4] bg-[#fffaf6] px-3.5 text-base outline-none transition focus:border-[#f4510a] focus:ring-4 focus:ring-[#f4510a]/15"
          />

          <label className="mt-4 block text-sm font-semibold" htmlFor="password">
            Contraseña
          </label>
          <div className="relative mt-1.5">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className="h-12 w-full rounded-xl border border-[#eadfd4] bg-[#fffaf6] px-3.5 pr-20 text-base outline-none transition focus:border-[#f4510a] focus:ring-4 focus:ring-[#f4510a]/15"
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold text-[#6d7392]"
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? "Ocultar" : "Ver"}
            </button>
          </div>

          {state.error ? (
            <p className="mt-4 text-sm font-medium text-[#b42318]" role="alert">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-6 h-12 w-full rounded-xl bg-linear-to-b from-[#ff7426] to-[#f4530b] text-base font-semibold text-white shadow-[0_8px_18px_-6px_rgba(244,81,10,0.55)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {pending ? "Ingresando…" : "Ingresar"}
          </button>
        </form>
      </div>
    </main>
  );
}
