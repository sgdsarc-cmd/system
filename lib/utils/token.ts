import crypto from "crypto";

/** Gera token criptograficamente seguro (hex 64 chars) */
export function gerarToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/** Retorna a data de expiração: agora + N horas */
export function expirarEm(horas: number): Date {
  return new Date(Date.now() + horas * 60 * 60 * 1000);
}

/** Verifica se o token ainda está dentro do prazo */
export function tokenExpirado(expiry: Date | null): boolean {
  if (!expiry) return true;
  return new Date() > expiry;
}
