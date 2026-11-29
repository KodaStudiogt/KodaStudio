// Huella de IP para el límite de solicitudes (T-67, hallazgo I-2).
// Sin dependencias de Deno para poder probarla también con Node (Web Crypto estándar).

/** Longitud mínima de IP_HASH_SALT: con menos, la huella de una IPv4 se revierte por fuerza bruta. */
export const KC_MIN_SALT_LENGTH = 32;

/** Devuelve la sal sin espacios en los extremos, o null si falta o es demasiado corta. */
export function kc_readIpSalt(kc_raw: string | undefined | null): string | null {
  const kc_salt = (kc_raw ?? "").trim();
  return kc_salt.length >= KC_MIN_SALT_LENGTH ? kc_salt : null;
}

/** HMAC-SHA-256 de la IP con la sal como clave, en hexadecimal (64 caracteres). */
export async function kc_hashIp(kc_ip: string, kc_salt: string): Promise<string> {
  const kc_encoder = new TextEncoder();
  const kc_key = await crypto.subtle.importKey(
    "raw", kc_encoder.encode(kc_salt), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const kc_mac = await crypto.subtle.sign("HMAC", kc_key, kc_encoder.encode(kc_ip));
  return Array.from(new Uint8Array(kc_mac), (kc_byte) => kc_byte.toString(16).padStart(2, "0")).join("");
}
