import {
  ClipboardList, CheckCircle, XCircle,
  PlayCircle, TrendingUp, TrendingDown,
} from "lucide-react";

interface KPIs {
  total:          number;
  finalizadas:    number;
  reprovadas:     number;
  emExecucao:     number;
  taxaConclusao:  number;
  taxaReprovacao: number;
}

interface KpiCardsProps { kpis: KPIs; }

export function KpiCards({ kpis }: KpiCardsProps) {
  const cards = [
    {
      label: "Total de Demandas",
      value: kpis.total,
      icon:  ClipboardList,
      bg:    "bg-blue-50",
      fg:    "text-blue-700",
      bord:  "border-blue-100",
      extra: null,
    },
    {
      label: "Finalizadas",
      value: kpis.finalizadas,
      icon:  CheckCircle,
      bg:    "bg-green-50",
      fg:    "text-green-700",
      bord:  "border-green-100",
      extra: `${kpis.taxaConclusao}% de conclusão`,
    },
    {
      label: "Em Execução",
      value: kpis.emExecucao,
      icon:  PlayCircle,
      bg:    "bg-purple-50",
      fg:    "text-purple-700",
      bord:  "border-purple-100",
      extra: null,
    },
    {
      label: "Reprovadas",
      value: kpis.reprovadas,
      icon:  XCircle,
      bg:    "bg-red-50",
      fg:    "text-red-700",
      bord:  "border-red-100",
      extra: `${kpis.taxaReprovacao}% de reprovação`,
    },
    {
      label: "Taxa de Conclusão",
      value: `${kpis.taxaConclusao}%`,
      icon:  TrendingUp,
      bg:    "bg-emerald-50",
      fg:    "text-emerald-700",
      bord:  "border-emerald-100",
      extra: null,
    },
    {
      label: "Taxa de Reprovação",
      value: `${kpis.taxaReprovacao}%`,
      icon:  TrendingDown,
      bg:    "bg-orange-50",
      fg:    "text-orange-700",
      bord:  "border-orange-100",
      extra: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`${c.bg} ${c.bord} border rounded-xl p-4 flex flex-col gap-2`}
        >
          <c.icon className={`h-5 w-5 ${c.fg}`} />
          <div>
            <p className="text-2xl font-bold text-gray-900">{c.value}</p>
            <p className={`text-xs font-medium ${c.fg}`}>{c.label}</p>
            {c.extra && (
              <p className="text-xs text-gray-400 mt-0.5">{c.extra}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
