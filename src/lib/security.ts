import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { customAlphabet } from "nanoid";

/** Slug curto e fácil de ler (sem 0/O, 1/l/I). */
export const newSlug = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 8);

export function newEditToken() {
  return randomBytes(24).toString("base64url");
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function safeEqualHex(a: string, b: string) {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function secret() {
  return process.env.APP_SECRET || process.env.ADMIN_PASSWORD || "dev-secret-troque-em-producao";
}

/** Hash do IP com sal: dá para limitar abuso sem guardar o IP de ninguém. */
export function hashIp(ip: string | null) {
  if (!ip) return null;
  return createHmac("sha256", secret()).update(`ip:${ip}`).digest("hex").slice(0, 32);
}

export function clientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip");
}

/** Valor do cookie de sessão do admin (derivado da senha; muda se a senha mudar). */
export function adminSessionValue() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", secret()).update(`admin:${password}`).digest("hex");
}

// ---------- Nome ----------

const BLOCKED = [
  "porra", "caralho", "buceta", "boceta", "puta", "viado", "cuzao", "merda", "foda",
  "fdp", "vtnc", "vsf", "pnc", "arrombad", "piroca", "xoxota", "bosta", "corno",
  "vagabund", "piranha", "retardad", "macaco", "nazista", "hitler", "estupr", "pedofil",
];
const IMPERSONATION = ["felipeerodrigo", "felipe&rodrigo", "felipeerodrigooficial", "oficial", "admin"];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[4@]/g, "a")
    .replace(/3/g, "e")
    .replace(/[1!]/g, "i")
    .replace(/0/g, "o")
    .replace(/\$/g, "s");
}

export type NameCheck = { ok: true; name: string } | { ok: false; error: string };

export function cleanName(raw: unknown): NameCheck {
  if (typeof raw !== "string") return { ok: false, error: "Escreva seu nome." };
  const name = raw
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30);
  if (name.length < 2) return { ok: false, error: "Seu nome precisa ter pelo menos 2 letras." };
  if (!/\p{L}/u.test(name)) return { ok: false, error: "Use letras no seu nome." };
  const flat = normalize(name).replace(/[^a-z&]/g, "");
  if (BLOCKED.some((word) => flat.includes(word))) {
    return { ok: false, error: "Escolha outro nome para aparecer no ranking." };
  }
  if (IMPERSONATION.includes(flat)) {
    return { ok: false, error: "Esse nome é reservado. Use o seu nome." };
  }
  return { ok: true, name };
}
