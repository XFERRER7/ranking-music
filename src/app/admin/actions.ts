"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { ADMIN_COOKIE, requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { adminSessionValue } from "@/lib/security";

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  const typed = Buffer.from(String(formData.get("password") ?? ""));
  const real = Buffer.from(password ?? "");
  const ok = Boolean(password) && typed.length === real.length && timingSafeEqual(typed, real);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return "Senha incorreta.";
  }
  (await cookies()).set(ADMIN_COOKIE, adminSessionValue()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin");
}

export async function setHidden(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const hidden = formData.get("hidden") === "true";
  await prisma.ranking.update({ where: { id }, data: { hidden } });
  updateTag("rankings");
  revalidatePath("/admin");
}

export async function deleteRanking(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.ranking.delete({ where: { id } });
  updateTag("rankings");
  revalidatePath("/admin");
}

export async function updateSong(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const rawYoutube = String(formData.get("youtubeId") ?? "").trim();
  const releasedIn = String(formData.get("releasedIn") ?? "").trim().slice(0, 40) || null;
  const active = formData.get("active") === "on";
  await prisma.song.update({
    where: { id },
    data: { youtubeId: extractYoutubeId(rawYoutube), releasedIn, active },
  });
  updateTag("rankings");
  revalidatePath("/admin");
}

/** Aceita o ID puro ou qualquer link do YouTube (watch, youtu.be, shorts, embed). */
function extractYoutubeId(value: string) {
  if (!value) return null;
  if (/^[\w-]{11}$/.test(value)) return value;
  const match = value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
  return match?.[1] ?? null;
}
