import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { TipoStatus } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Formatação ────────────────────────────────────────────────────────────────

export function formatarCPF(cpf: string): string {
  const numeros = cpf.replace(/\D/g, "");
  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

export function formatarData(data: Date | string): string {
  return new Date(data).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatarDataHora(data: Date | string): string {
  return new Date(data).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ── Status ────────────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<TipoStatus, string> = {
  EM_ANALISE: "Em Análise",
  APROVADO: "Aprovado",
  REPROVADO: "Reprovado",
  FINALIZADO: "Finalizado",
  EM_VALIDACAO: "Em Validação",
  EM_EXECUCAO: "Em Execução",
};

export const STATUS_COLORS: Record<TipoStatus, string> = {
  EM_ANALISE: "bg-yellow-100 text-yellow-800",
  APROVADO: "bg-green-100 text-green-800",
  REPROVADO: "bg-red-100 text-red-800",
  FINALIZADO: "bg-gray-100 text-gray-800",
  EM_VALIDACAO: "bg-blue-100 text-blue-800",
  EM_EXECUCAO: "bg-purple-100 text-purple-800",
};

// ── Abrangência ───────────────────────────────────────────────────────────────

export const ABRANGENCIA_LABELS = {
  TODOS_MUNICIPIOS: "Todos os Municípios",
  UNICO_MUNICIPIO: "Único Município",
  TODOS_MUNICIPIOS_DRE: "Todos os Municípios da DRE",
  MUNICIPIOS_SELECIONADOS: "Municípios Selecionados",
};

// ── RBAC ──────────────────────────────────────────────────────────────────────

export const ROLE_LABELS = {
  ADMIN: "Administrador",
  GESTOR: "Gestor",
  ANALISTA: "Analista",
  USUARIO: "Usuário",
};

// ── Resposta padrão da API ────────────────────────────────────────────────────

export function apiSuccess<T>(data: T, message?: string) {
  return { success: true, data, message };
}

export function apiError(message: string, status = 400) {
  return { success: false, error: message, status };
}

// ── Paginação ─────────────────────────────────────────────────────────────────

export function calcularPaginacao(pagina: number, itensPorPagina = 10) {
  const skip = (pagina - 1) * itensPorPagina;
  return { skip, take: itensPorPagina };
}
