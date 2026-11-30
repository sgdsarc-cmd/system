import Link from "next/link";
import { Calendar, User, MapPin, ArrowRight } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { formatarData, ABRANGENCIA_LABELS } from "@/lib/utils";
import { TipoStatus, TipoAbrangencia } from "@prisma/client";

interface DemandaCardProps {
  demanda: {
    id: number;
    titulo: string;
    objetivo: string;
    dataInicio: Date | string;
    dataTermino: Date | string;
    createdAt: Date | string;
    user: { nome: string };
    status: { tipo: TipoStatus };
    politica: { nome: string };
    programa: { nome: string };
    abrangencia: {
      tipo: TipoAbrangencia;
      municipio: { nome: string } | null;
    };
  };
}

export function DemandaCard({ demanda }: DemandaCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-400 font-mono">#{demanda.id}</span>
            <StatusBadge tipo={demanda.status.tipo} />
          </div>
          <h3 className="font-semibold text-gray-900 truncate text-sm leading-snug">
            {demanda.titulo}
          </h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
            {demanda.objetivo}
          </p>
        </div>
        <Link
          href={`/demandas/${demanda.id}`}
          className="shrink-0 text-gray-300 group-hover:text-blue-900 transition-colors mt-1"
        >
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <User className="h-3.5 w-3.5" />
          {demanda.user.nome}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {demanda.abrangencia.municipio?.nome ??
            ABRANGENCIA_LABELS[demanda.abrangencia.tipo]}
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {formatarData(demanda.dataInicio)}
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          até {formatarData(demanda.dataTermino)}
        </span>
      </div>

      <div className="mt-2 flex gap-2 text-xs">
        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full truncate max-w-[180px]">
          {demanda.politica.nome}
        </span>
        <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full truncate max-w-[180px]">
          {demanda.programa.nome}
        </span>
      </div>
    </div>
  );
}
