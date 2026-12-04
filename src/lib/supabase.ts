import { createClient } from "@supabase/supabase-js";
import type { UserRole } from "./types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

const USERNAME_EMAIL_MAP: Record<string, string> = {
  admin: "admin@rayitodesol.app",
  administrador: "admin@rayitodesol.app",
  papas: "papas@rayitodesol.app",
  papás: "papas@rayitodesol.app",
  papa: "papas@rayitodesol.app",
  mama: "papas@rayitodesol.app",
};

export function resolveLoginEmail(usernameOrEmail: string): string {
  const cleaned = usernameOrEmail.trim().toLowerCase();
  if (cleaned.includes("@")) return cleaned;
  return USERNAME_EMAIL_MAP[cleaned] ?? `${cleaned}@rayitodesol.app`;
}

export function extractAuthRole(appMetadata?: Record<string, unknown>): UserRole | null {
  const role = appMetadata?.role;
  if (role === "admin" || role === "papas") {
    return role;
  }
  return null;
}
