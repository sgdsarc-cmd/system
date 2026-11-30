"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { STATUS_LABELS } from "@/lib/utils";
import { TipoStatus } from "@prisma/client";

interface StatusOption { id: number; tipo: TipoStatus; }

interface FiltrosDemandaProps {
  statusList: StatusOption[];
}

export function FiltrosDemanda({ statusList }: FiltrosDemandaProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const [busca,       setBusca]       = useState(searchParams.get("busca") ?? "");
  const [statusId,    setStatusId]    = useState(searchParams.get("statusId") ?? "");
  const [dataInicio,  setDataInicio]  = useState(searchParams.get("dataInicio") ?? "");
  const [dataTermino, setDataTermino] = useState(searchParams.get("dataTermino") ?? "");

  const aplicar = useCallback(() => {
    const params = new URLSearchParams();
    if (busca)       params.set("busca",       busca);
    if (statusId)    params.set("statusId",    statusId);
    if (dataInicio)  params.set("dataInicio",  dataInicio);
    if (dataTermino) params.set("dataTermino", dataTermino);
    params.set("pagina", "1");
    router.push(`${pathname}?${params.toString()}`);
  }, [busca, statusId, dataInicio, dataTermino, pathname, router]);

  const limpar = useCallback(() => {
    setBusca(""); setStatusId(""); setDataInicio(""); setDataTermino("");
    router.push(pathname);
  }, [pathname, router]);

  const temFiltro = !!(busca || statusId || dataInicio || dataTermino);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <SlidersHorizontal className="h-4 w-4" />
        Filtros
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && aplicar()}
            placeholder="Buscar por título..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        {/* Status */}
        <select
          value={statusId}
          onChange={(e) => setStatusId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white text-gray-700"
        >
          <option value="">Todos os status</option>
          {statusList.map((s) => (
            <option key={s.id} value={s.id}>
              {STATUS_LABELS[s.tipo]}
            </option>
          ))}
        </select>

        {/* Data início */}
        <input
          type="date"
          value={dataInicio}
          onChange={(e) => setDataInicio(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-900 text-gray-700"
          title="Data de início"
        />

        {/* Data término */}
        <input
          type="date"
          value={dataTermino}
          onChange={(e) => setDataTermino(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-900 text-gray-700"
          title="Data de término"
        />
      </div>

      <div className="flex gap-2 justify-end">
        {temFiltro && (
          <button
            onClick={limpar}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-600
              hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Limpar
          </button>
        )}
        <button
          onClick={aplicar}
          className="flex items-center gap-1.5 px-4 py-2 text-sm text-white
            bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors font-medium"
        >
          <Search className="h-3.5 w-3.5" />
          Buscar
        </button>
      </div>
    </div>
  );
}
