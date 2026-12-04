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

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function resolveLoginEmail(usernameOrEmail: string): string {
  const cleaned = usernameOrEmail.trim().toLowerCase();
  if (cleaned.includes("@")) return cleaned;
  const slug = normalizeUsername(cleaned);
  return `${slug}@rayitodesol.app`;
}

export function extractAuthRole(appMetadata?: Record<string, unknown>): UserRole | null {
  const role = appMetadata?.role;
  if (role === "admin" || role === "papas") {
    return role;
  }
  return null;
}
