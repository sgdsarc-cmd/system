import { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { TipoStatus } from "@prisma/client";
import { STATUS_LABELS, STATUS_COLORS, formatarData } from "@/lib/utils";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  PlayCircle,
} from "lucide-react";

export const metadata: Metadata = { title: "Dashboard" };

async function getDashboardData(userId: string, role: string) {
  const whereClause =
    role === "USUARIO" ? { userId: parseInt(userId) } : {};

  const [total, porStatus, recentes] = await Promise.all([
    prisma.demanda.count({ where: whereClause }),
    prisma.demanda.groupBy({
      by: ["statusId"],
      _count: { id: true },
      where: whereClause,
    }),
    prisma.demanda.findMany({
      where: whereClause,
      include: {
        status: true,
        user: { select: { nome: true } },
        politica: { select: { nome: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const statusMap = porStatus.reduce(
    (acc, s) => ({ ...acc, [s.statusId]: s._count.id }),
    {} as Record<number, number>
  );

  return { total, statusMap, recentes };
}

export default async function DashboardPage() {
  const user = await requireAuth();
  const { total, recentes } = await getDashboardData(user.id, user.role);

  const stats = [
    {
      label: "Total de Demandas",
      value: total,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Em Análise",
      value: "-",
      icon: Clock,
      color: "bg-yellow-50 text-yellow-700",
    },
    {
      label: "Em Execução",
      value: "-",
      icon: PlayCircle,
      color: "bg-purple-50 text-purple-700",
    },
    {
      label: "Finalizadas",
      value: "-",
      icon: CheckCircle,
      color: "bg-green-50 text-green-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">DASHBOARD DAS DEMANDAS</h1>
        <p className="text-gray-500 text-sm mt-1">
          Visão geral da situação das demandas institucionais da Secretaria Adjunta de Regime de Colaboração
        </p>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Demandas recentes */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Demandas Recentes</h2>
          <Link
            href="/demandas"
            className="text-sm text-blue-900 hover:underline"
          >
            Ver todas
          </Link>
        </div>

        {recentes.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <ClipboardList className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Nenhuma demanda cadastrada ainda.</p>
            <Link
              href="/demandas/nova"
              className="inline-block mt-3 text-sm text-blue-900 hover:underline"
            >
              Criar primeira demanda
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentes.map((demanda) => (
              <Link
                key={demanda.id}
                href={`/demandas/${demanda.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    #{demanda.id} — {demanda.titulo}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {demanda.user.nome} · {formatarData(demanda.createdAt)}
                  </p>
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap
                    ${STATUS_COLORS[demanda.status.tipo]}`}
                >
                  {STATUS_LABELS[demanda.status.tipo]}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
