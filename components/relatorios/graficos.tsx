"use client";

import { TipoStatus } from "@prisma/client";
import { STATUS_COLORS } from "@/lib/utils";

// ── Paleta de cores para gráficos ─────────────────────────────────────────────
const CORES = [
  "#1e3a5f", "#2d6a9f", "#3498db", "#5dade2", "#85c1e9",
  "#16a34a", "#7c3aed", "#db2777", "#d97706", "#64748b",
];

// ═══════════════════════════════════════════════════════════════════════════════
// 1. Gráfico de Barras — Demandas por Mês
// ═══════════════════════════════════════════════════════════════════════════════
interface DadoMes { mes: string; label: string; total: number; }

export function GraficoBarrasMes({ dados }: { dados: DadoMes[] }) {
  if (!dados.length) return <EmptyChart />;

  const max    = Math.max(...dados.map((d) => d.total), 1);
  const largura = 600;
  const altura  = 240;
  const padH    = 40;
  const padV    = 24;
  const areaW   = largura - padH * 2;
  const areaH   = altura  - padV * 2;
  const barW    = Math.floor(areaW / dados.length) - 4;

  return (
    <svg viewBox={`0 0 ${largura} ${altura}`} className="w-full" role="img" aria-label="Demandas por mês">
      {/* Linhas de grade */}
      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
        const y = padV + areaH * (1 - frac);
        return (
          <g key={frac}>
            <line x1={padH} y1={y} x2={largura - padH} y2={y}
              stroke="#e2e8f0" strokeWidth="1" />
            <text x={padH - 6} y={y + 4} textAnchor="end"
              fontSize="9" fill="#94a3b8">
              {Math.round(max * frac)}
            </text>
          </g>
        );
      })}

      {/* Barras */}
      {dados.map((d, i) => {
        const x    = padH + i * (areaW / dados.length) + 2;
        const h    = (d.total / max) * areaH;
        const y    = padV + areaH - h;
        const cx   = x + barW / 2;

        return (
          <g key={d.mes}>
            <rect
              x={x} y={y} width={barW} height={h}
              fill="#1e3a5f" rx="3"
              className="hover:opacity-80 transition-opacity cursor-pointer"
            />
            {d.total > 0 && (
              <text x={cx} y={y - 4} textAnchor="middle"
                fontSize="9" fill="#1e3a5f" fontWeight="600">
                {d.total}
              </text>
            )}
            <text x={cx} y={padV + areaH + 14} textAnchor="middle"
              fontSize="9" fill="#64748b">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. Gráfico de Rosca — Demandas por Status
// ═══════════════════════════════════════════════════════════════════════════════
interface DadoStatus {
  tipo:  TipoStatus;
  label: string;
  total: number;
}

const COR_STATUS: Record<TipoStatus, string> = {
  EM_ANALISE:   "#d97706",
  APROVADO:     "#16a34a",
  REPROVADO:    "#dc2626",
  FINALIZADO:   "#64748b",
  EM_VALIDACAO: "#2563eb",
  EM_EXECUCAO:  "#7c3aed",
};

export function GraficoRoscaStatus({ dados }: { dados: DadoStatus[] }) {
  const total = dados.reduce((s, d) => s + d.total, 0);
  if (!total) return <EmptyChart />;

  const cx = 100, cy = 100, r = 70, inner = 42;
  let angAcum = -Math.PI / 2;

  function arcPath(inicio: number, fim: number) {
    const x1 = cx + r * Math.cos(inicio);
    const y1 = cy + r * Math.sin(inicio);
    const x2 = cx + r * Math.cos(fim);
    const y2 = cy + r * Math.sin(fim);
    const xi1 = cx + inner * Math.cos(inicio);
    const yi1 = cy + inner * Math.sin(inicio);
    const xi2 = cx + inner * Math.cos(fim);
    const yi2 = cy + inner * Math.sin(fim);
    const large = fim - inicio > Math.PI ? 1 : 0;
    return `M${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2}
            L${xi2},${yi2} A${inner},${inner} 0 ${large},0 ${xi1},${yi1} Z`;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <svg viewBox="0 0 200 200" className="w-44 h-44 shrink-0" role="img" aria-label="Status das demandas">
        {dados.filter((d) => d.total > 0).map((d) => {
          const ang  = (d.total / total) * 2 * Math.PI;
          const path = arcPath(angAcum, angAcum + ang);
          angAcum   += ang;
          return (
            <path key={d.tipo} d={path} fill={COR_STATUS[d.tipo]}
              className="hover:opacity-80 transition-opacity cursor-pointer">
              <title>{d.label}: {d.total}</title>
            </path>
          );
        })}
        {/* Centro */}
        <text x={cx} y={cy - 6}  textAnchor="middle" fontSize="22" fontWeight="700" fill="#1e293b">{total}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9"  fill="#64748b">demandas</text>
      </svg>

      {/* Legenda */}
      <div className="flex flex-col gap-1.5 flex-1">
        {dados.map((d) => (
          <div key={d.tipo} className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full shrink-0"
                style={{ background: COR_STATUS[d.tipo] }} />
              <span className="text-gray-700">{d.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">{d.total}</span>
              <span className="text-xs text-gray-400">
                {total > 0 ? Math.round((d.total / total) * 100) : 0}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. Gráfico de Barras Horizontais — Por Área / Por Política
// ═══════════════════════════════════════════════════════════════════════════════
interface DadoHoriz { nome?: string; area?: string; total: number; }

export function GraficoBarrasHoriz({
  dados, corIndex = 0,
}: {
  dados: DadoHoriz[];
  corIndex?: number;
}) {
  if (!dados.length) return <EmptyChart />;

  const max   = Math.max(...dados.map((d) => d.total), 1);
  const items = dados.slice(0, 8);

  return (
    <div className="space-y-2">
      {items.map((d, i) => {
        const pct   = (d.total / max) * 100;
        const label = d.nome ?? d.area ?? "—";
        const cor   = CORES[(i + corIndex) % CORES.length];

        return (
          <div key={label} className="flex items-center gap-3">
            <div className="w-28 text-xs text-gray-600 truncate shrink-0" title={label}>
              {label}
            </div>
            <div className="flex-1 bg-gray-100 rounded-full h-5 relative overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: cor }}
              />
              <span className="absolute inset-0 flex items-center pl-2 text-xs font-semibold text-white">
                {pct > 25 ? d.total : ""}
              </span>
            </div>
            <span className="text-xs font-semibold text-gray-700 w-6 text-right shrink-0">
              {d.total}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── Fallback vazio ─────────────────────────────────────────────────────────────
function EmptyChart() {
  return (
    <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
      Sem dados para o período selecionado.
    </div>
  );
}
