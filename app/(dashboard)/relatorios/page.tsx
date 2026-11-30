import { Metadata }   from "next";
import { Suspense }   from "react";
import { requireAuth, isGestorOrAbove } from "@/lib/auth/session";
import { prisma }     from "@/lib/db/prisma";
import {
  getKPIs, getTotaisPorStatus,
  getDemandaPorMes, getDemandaPorArea,
  getDemandaPorPolitica,
  type FiltroRelatorio,
} from "@/lib/services/relatorio.service";
import { KpiCards }          from "@/components/relatorios/kpi-cards";
import { FiltrosRelatorio }  from "@/components/relatorios/filtros-relatorio";
import {
  GraficoBarrasMes,
  GraficoRoscaStatus,
  GraficoBarrasHoriz,
} from "@/components/relatorios/graficos";
import { BarChart3, Loader2 } from "lucide-react";

export const metadata: Metadata = { title: "Relatórios" };

interface PageProps {
  searchParams: {
    dataInicio?:  string;
    dataTermino?: string;
    areaId?:      string;
    politicaId?:  string;
  };
}

export default async function RelatoriosPage({ searchParams }: PageProps) {
  const user = await requireAuth();

  const filtro: FiltroRelatorio = {
    dataInicio:  searchParams.dataInicio,
    dataTermino: searchParams.dataTermino,
    areaId:      searchParams.areaId     ? parseInt(searchParams.areaId)     : undefined,
    politicaId:  searchParams.politicaId ? parseInt(searchParams.politicaId) : undefined,
    userId:      user.role === "USUARIO" ? parseInt(user.id) : undefined,
  };

  const [kpis, porStatus, porMes, porArea, porPolitica, politicas, areas] =
    await Promise.all([
      getKPIs(filtro),
      getTotaisPorStatus(filtro),
      getDemandaPorMes(filtro),
      getDemandaPorArea(filtro),
      getDemandaPorPolitica(filtro),
      prisma.politica.findMany({ orderBy: { nome: "asc" } }),
      prisma.area.findMany({ orderBy: { descricao: "asc" } }),
    ]);

  const podeExportar = isGestorOrAbove(user.role);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 p-2 rounded-lg">
          <BarChart3 className="h-5 w-5 text-blue-900" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-500 text-sm">
            Análise e exportação das demandas institucionais
          </p>
        </div>
      </div>

      {/* Filtros */}
      <Suspense fallback={null}>
        <FiltrosRelatorio
          politicas={politicas.map((p) => ({ id: p.id, nome: p.nome }))}
          areas={areas.map((a) => ({ id: a.id, nome: a.descricao }))}
          podeExportar={podeExportar}
        />
      </Suspense>

      {/* KPIs */}
      <KpiCards kpis={kpis} />

      {/* Gráficos — linha 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Demandas por mês — ocupa 2 colunas */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">
            Demandas por Mês — últimos 12 meses
          </h2>
          <GraficoBarrasMes dados={porMes} />
        </div>

        {/* Status — rosca */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">
            Distribuição por Status
          </h2>
          <GraficoRoscaStatus dados={porStatus} />
        </div>
      </div>

      {/* Gráficos — linha 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Por área */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">
            Demandas por Área
          </h2>
          <GraficoBarrasHoriz dados={porArea} corIndex={0} />
        </div>

        {/* Por política */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">
            Demandas por Política
          </h2>
          <GraficoBarrasHoriz
            dados={porPolitica.map((p) => ({ nome: p.nome, total: p.total }))}
            corIndex={3}
          />
        </div>
      </div>

      {/* Tabela resumo de status */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Resumo por Status
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Status</th>
                <th className="text-right py-2 px-3 text-gray-500 font-medium">Quantidade</th>
                <th className="text-right py-2 px-3 text-gray-500 font-medium">Percentual</th>
                <th className="py-2 px-3 w-40">Distribuição</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {porStatus.map((s) => {
                const pct = kpis.total > 0
                  ? Math.round((s.total / kpis.total) * 100)
                  : 0;
                return (
                  <tr key={s.tipo}>
                    <td className="py-2.5 px-3 font-medium text-gray-800">{s.label}</td>
                    <td className="py-2.5 px-3 text-right text-gray-700">{s.total}</td>
                    <td className="py-2.5 px-3 text-right text-gray-500">{pct}%</td>
                    <td className="py-2.5 px-3">
                      <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-900 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-200">
                <td className="py-2.5 px-3 font-semibold text-gray-900">Total</td>
                <td className="py-2.5 px-3 text-right font-semibold text-gray-900">
                  {kpis.total}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold text-gray-900">100%</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
