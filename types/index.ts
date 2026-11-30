import { Role, TipoStatus, TipoAbrangencia } from "@prisma/client";

// ── Sessão estendida ──────────────────────────────────────────────────────────

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  areaId: number;
  nivelId: number;
}

// ── API Response padrão ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ── Paginação ─────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  pagina: number;
  totalPaginas: number;
  itensPorPagina: number;
}

export interface PaginacaoParams {
  pagina?: number;
  itensPorPagina?: number;
  busca?: string;
  statusId?: number;
  userId?: number;
}

// ── Demanda ───────────────────────────────────────────────────────────────────

export interface DemandaComRelacoes {
  id: number;
  titulo: string;
  objetivo: string;
  justificativa: string;
  canalUtilizado: string;
  entregasVerificaveis: string;
  dataInicio: Date;
  dataTermino: Date;
  orientacoes: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: { id: number; nome: string; email: string };
  responsavel: { id: number; nome: string; email: string } | null;
  politica: { id: number; nome: string };
  programa: { id: number; nome: string };
  abrangencia: {
    id: number;
    tipo: TipoAbrangencia;
    municipio: { id: number; nome: string } | null;
  };
  status: { id: number; tipo: TipoStatus };
  historico: HistoricoItem[];
}

export interface HistoricoItem {
  id: number;
  acao: string;
  descricao: string;
  statusDe: string | null;
  statusPara: string | null;
  createdAt: Date;
  user: { id: number; nome: string };
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalDemandas: number;
  emAnalise: number;
  emExecucao: number;
  finalizadas: number;
  reprovadas: number;
  demandasRecentes: DemandaComRelacoes[];
}
