import "server-only";
import { cookies } from "next/headers";
import { adminSessionValue, safeEqualHex } from "@/lib/security";

export const ADMIN_COOKIE = "rg_admin";

export function adminEnabled() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export async function isAdmin() {
  const expected = adminSessionValue();
  if (!expected) return false;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(value && /^[0-9a-f]+$/.test(value) && safeEqualHex(value, expected));
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Acesso negado");
}
