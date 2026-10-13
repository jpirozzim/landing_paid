"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  error?: string;
};

export async function login(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Ingresa email y contraseña." };
  }

  const supabase = await createClient();
  let error: { message: string } | null = null;
  try {
    const result = await supabase.auth.signInWithPassword({ email, password });
    error = result.error;
  } catch (caught) {
    console.error("login failed", caught);
    return { error: "No se pudo iniciar sesión. Intenta de nuevo." };
  }

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("invalid") || message.includes("credentials")) {
      return { error: "Email o contraseña incorrectos." };
    }
    if (message.includes("confirm")) {
      return { error: "Confirma tu email antes de ingresar." };
    }
    return { error: "No se pudo iniciar sesión. Intenta de nuevo." };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin");
}
