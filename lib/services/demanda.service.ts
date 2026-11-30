import { prisma } from "@/lib/db/prisma";
import { Prisma, TipoStatus } from "@prisma/client";
import { calcularPaginacao } from "@/lib/utils";

export interface FiltroDemanda {
  pagina?:      number;
  busca?:       string;
  statusId?:    number;
  politicaId?:  number;
  programaId?:  number;
  dataInicio?:  string;
  dataTermino?: string;
  userId?:      number; // filtra por criador (role USUARIO)
}

export const includeCompleto = {
  user:        { select: { id: true, nome: true, email: true } },
  responsavel: { select: { id: true, nome: true, email: true } },
  status:      true,
  politica:    true,
  programa:    true,
  abrangencia: {
    include: {
      municipio: {
        include: { dre: { select: { id: true, nome: true } } },
      },
    },
  },
  historico: {
    orderBy: { createdAt: "desc" as const },
    include: { user: { select: { id: true, nome: true } } },
  },
} satisfies Prisma.DemandaInclude;

export async function listarDemandas(filtro: FiltroDemanda) {
  const { pagina = 1, busca, statusId, politicaId, dataInicio, dataTermino, userId } = filtro;
  const { skip, take } = calcularPaginacao(pagina, 10);

  const where: Prisma.DemandaWhereInput = {
    ...(userId && { userId }),
    ...(busca && {
      OR: [
        { titulo:    { contains: busca, mode: "insensitive" } },
        { objetivo:  { contains: busca, mode: "insensitive" } },
      ],
    }),
    ...(statusId   && { statusId }),
    ...(politicaId && { politicaId }),
    ...(dataInicio  && { dataInicio:  { gte: new Date(dataInicio) } }),
    ...(dataTermino && { dataTermino: { lte: new Date(dataTermino) } }),
  };

  const [items, total] = await Promise.all([
    prisma.demanda.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user:     { select: { id: true, nome: true } },
        status:   { select: { id: true, tipo: true } },
        politica: { select: { id: true, nome: true } },
        programa: { select: { id: true, nome: true } },
        abrangencia: { include: { municipio: { select: { id: true, nome: true } } } },
      },
    }),
    prisma.demanda.count({ where }),
  ]);

  return { items, total, pagina, totalPaginas: Math.ceil(total / take) };
}

export async function buscarDemandaPorId(id: number) {
  return prisma.demanda.findUnique({ where: { id }, include: includeCompleto });
}

export async function contarPorStatus(userId?: number) {
  const where: Prisma.DemandaWhereInput = userId ? { userId } : {};

  const grupos = await prisma.demanda.groupBy({
    by: ["statusId"],
    _count: { id: true },
    where,
  });

  // Retorna mapa statusId → contagem
  return grupos.reduce(
    (acc, g) => ({ ...acc, [g.statusId]: g._count.id }),
    {} as Record<number, number>
  );
}

export async function buscarStatusTodos() {
  return prisma.status.findMany({ orderBy: { id: "asc" } });
}
