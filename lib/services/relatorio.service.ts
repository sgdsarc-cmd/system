import { prisma } from "@/lib/db/prisma";
import { TipoStatus } from "@prisma/client";
import { STATUS_LABELS } from "@/lib/utils";

export interface FiltroRelatorio {
  dataInicio?:  string;
  dataTermino?: string;
  areaId?:      number;
  politicaId?:  number;
  userId?:      number; // restringe ao próprio usuário (role USUARIO)
}

// ── 1. Totais por status ───────────────────────────────────────────────────────
export async function getTotaisPorStatus(filtro: FiltroRelatorio) {
  const where = montarWhere(filtro);

  const grupos = await prisma.demanda.groupBy({
    by:    ["statusId"],
    _count: { id: true },
    where,
  });

  const todosStatus = await prisma.status.findMany();
  const mapaStatus  = Object.fromEntries(todosStatus.map((s) => [s.id, s.tipo]));

  return todosStatus.map((s) => ({
    statusId: s.id,
    tipo:     s.tipo,
    label:    STATUS_LABELS[s.tipo],
    total:    grupos.find((g) => g.statusId === s.id)?._count.id ?? 0,
  }));
}

// ── 2. Demandas por mês (últimos 12 meses) ────────────────────────────────────
export async function getDemandaPorMes(filtro: FiltroRelatorio) {
  const where = montarWhere(filtro);

  const demandas = await prisma.demanda.findMany({
    where,
    select: { createdAt: true, status: { select: { tipo: true } } },
    orderBy: { createdAt: "asc" },
  });

  // Agrupa por ano-mês
  const mapa = new Map<string, number>();
  for (const d of demandas) {
    const chave = `${d.createdAt.getFullYear()}-${String(d.createdAt.getMonth() + 1).padStart(2, "0")}`;
    mapa.set(chave, (mapa.get(chave) ?? 0) + 1);
  }

  // Gera os últimos 12 meses garantindo meses sem demandas como zero
  const resultado: { mes: string; label: string; total: number }[] = [];
  const hoje = new Date();
  for (let i = 11; i >= 0; i--) {
    const d     = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
    resultado.push({ mes: chave, label, total: mapa.get(chave) ?? 0 });
  }

  return resultado;
}

// ── 3. Demandas por área ──────────────────────────────────────────────────────
export async function getDemandaPorArea(filtro: FiltroRelatorio) {
  const where = montarWhere(filtro);

  const grupos = await prisma.demanda.groupBy({
    by:    ["userId"],
    _count: { id: true },
    where,
  });

  // Busca as áreas dos usuários
  const userIds = grupos.map((g) => g.userId);
  const usuarios = await prisma.user.findMany({
    where:  { id: { in: userIds } },
    select: { id: true, area: { select: { descricao: true } } },
  });

  const mapaArea = new Map<string, number>();
  for (const g of grupos) {
    const user = usuarios.find((u) => u.id === g.userId);
    const area = user?.area.descricao ?? "Sem área";
    mapaArea.set(area, (mapaArea.get(area) ?? 0) + g._count.id);
  }

  return Array.from(mapaArea.entries())
    .map(([area, total]) => ({ area, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
}

// ── 4. Demandas por política ──────────────────────────────────────────────────
export async function getDemandaPorPolitica(filtro: FiltroRelatorio) {
  const where = montarWhere(filtro);

  const grupos = await prisma.demanda.groupBy({
    by:    ["politicaId"],
    _count: { id: true },
    where,
  });

  const politicaIds = grupos.map((g) => g.politicaId);
  const politicas   = await prisma.politica.findMany({
    where: { id: { in: politicaIds } },
  });

  return grupos
    .map((g) => ({
      politicaId: g.politicaId,
      nome:       politicas.find((p) => p.id === g.politicaId)?.nome ?? "—",
      total:      g._count.id,
    }))
    .sort((a, b) => b.total - a.total);
}

// ── 5. KPIs gerais ────────────────────────────────────────────────────────────
export async function getKPIs(filtro: FiltroRelatorio) {
  const where = montarWhere(filtro);

  const [
    total,
    finalizadas,
    reprovadas,
    emExecucao,
  ] = await Promise.all([
    prisma.demanda.count({ where }),
    prisma.demanda.count({ where: { ...where, status: { tipo: "FINALIZADO"  } } }),
    prisma.demanda.count({ where: { ...where, status: { tipo: "REPROVADO"   } } }),
    prisma.demanda.count({ where: { ...where, status: { tipo: "EM_EXECUCAO" } } }),
  ]);

  const taxaConclusao  = total > 0 ? Math.round((finalizadas / total) * 100) : 0;
  const taxaReprovacao = total > 0 ? Math.round((reprovadas  / total) * 100) : 0;

  return {
    total,
    finalizadas,
    reprovadas,
    emExecucao,
    taxaConclusao,
    taxaReprovacao,
  };
}

// ── 6. Tabela completa para exportação ────────────────────────────────────────
export async function getDemandасCompletas(filtro: FiltroRelatorio) {
  const where = montarWhere(filtro);

  return prisma.demanda.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user:        { select: { nome: true, email: true, area: { select: { descricao: true } } } },
      status:      { select: { tipo: true } },
      politica:    { select: { nome: true } },
      programa:    { select: { nome: true } },
      abrangencia: { include: { municipio: { select: { nome: true } } } },
    },
  });
}

// ── Helper: monta cláusula WHERE ──────────────────────────────────────────────
function montarWhere(filtro: FiltroRelatorio) {
  const { dataInicio, dataTermino, areaId, politicaId, userId } = filtro;

  return {
    ...(userId     && { userId }),
    ...(politicaId && { politicaId }),
    ...(areaId     && {
      user: { areaId },
    }),
    ...(dataInicio || dataTermino
      ? {
          createdAt: {
            ...(dataInicio  && { gte: new Date(dataInicio) }),
            ...(dataTermino && { lte: new Date(dataTermino + "T23:59:59") }),
          },
        }
      : {}),
  };
}
