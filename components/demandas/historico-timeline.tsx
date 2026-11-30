import { formatarDataHora } from "@/lib/utils";
import { CheckCircle, Edit, RefreshCw, PlusCircle, Clock } from "lucide-react";

interface HistoricoItem {
  id:         number;
  acao:       string;
  descricao:  string;
  statusDe:   string | null;
  statusPara: string | null;
  createdAt:  Date | string;
  user:       { id: number; nome: string };
}

interface HistoricoTimelineProps {
  historico: HistoricoItem[];
}

function AcaoIcon({ acao }: { acao: string }) {
  if (acao === "CRIAÇÃO")          return <PlusCircle   className="h-4 w-4 text-green-600"  />;
  if (acao === "EDIÇÃO")           return <Edit         className="h-4 w-4 text-blue-600"   />;
  if (acao === "MUDANÇA DE STATUS") return <RefreshCw   className="h-4 w-4 text-purple-600" />;
  return                                   <Clock       className="h-4 w-4 text-gray-400"   />;
}

function AcaoColor(acao: string) {
  if (acao === "CRIAÇÃO")           return "bg-green-100 border-green-200";
  if (acao === "EDIÇÃO")            return "bg-blue-100 border-blue-200";
  if (acao === "MUDANÇA DE STATUS") return "bg-purple-100 border-purple-200";
  return "bg-gray-100 border-gray-200";
}

export function HistoricoTimeline({ historico }: HistoricoTimelineProps) {
  if (!historico.length) {
    return (
      <p className="text-sm text-gray-400 text-center py-6">
        Nenhum histórico registrado.
      </p>
    );
  }

  return (
    <div className="relative space-y-0">
      {/* Linha vertical */}
      <div className="absolute left-5 top-5 bottom-5 w-px bg-gray-200" />

      {historico.map((item, idx) => (
        <div key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
          {/* Ícone */}
          <div
            className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center
              rounded-full border-2 ${AcaoColor(item.acao)}`}
          >
            <AcaoIcon acao={item.acao} />
          </div>

          {/* Conteúdo */}
          <div className="flex-1 pt-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
              <span className="text-sm font-medium text-gray-900">{item.acao}</span>
              <span className="text-xs text-gray-400">por {item.user.nome}</span>
              <span className="text-xs text-gray-400">
                · {formatarDataHora(item.createdAt)}
              </span>
            </div>

            <p className="text-sm text-gray-600">{item.descricao}</p>

            {item.statusDe && item.statusPara && (
              <div className="mt-1.5 flex items-center gap-2 text-xs">
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {item.statusDe}
                </span>
                <span className="text-gray-400">→</span>
                <span className="bg-blue-100 text-blue-700 font-medium px-2 py-0.5 rounded">
                  {item.statusPara}
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
