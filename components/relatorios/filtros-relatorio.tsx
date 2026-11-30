"use client";

import { useCallback, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X, Download, Loader2 } from "lucide-react";

interface SelectOption { id: number; nome: string; }

interface FiltrosRelatorioProps {
  politicas: SelectOption[];
  areas:     SelectOption[];
  podeExportar: boolean;
}

export function FiltrosRelatorio({ politicas, areas, podeExportar }: FiltrosRelatorioProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const [dataInicio,  setDataInicio]  = useState(searchParams.get("dataInicio")  ?? "");
  const [dataTermino, setDataTermino] = useState(searchParams.get("dataTermino") ?? "");
  const [areaId,      setAreaId]      = useState(searchParams.get("areaId")      ?? "");
  const [politicaId,  setPoliticaId]  = useState(searchParams.get("politicaId") ?? "");
  const [exportando,  setExportando]  = useState(false);

  const aplicar = useCallback(() => {
    const params = new URLSearchParams();
    if (dataInicio)  params.set("dataInicio",  dataInicio);
    if (dataTermino) params.set("dataTermino", dataTermino);
    if (areaId)      params.set("areaId",      areaId);
    if (politicaId)  params.set("politicaId",  politicaId);
    router.push(`${pathname}?${params.toString()}`);
  }, [dataInicio, dataTermino, areaId, politicaId, pathname, router]);

  const limpar = useCallback(() => {
    setDataInicio(""); setDataTermino("");
    setAreaId(""); setPoliticaId("");
    router.push(pathname);
  }, [pathname, router]);

  async function exportarCSV() {
    setExportando(true);
    try {
      const params = new URLSearchParams();
      if (dataInicio)  params.set("dataInicio",  dataInicio);
      if (dataTermino) params.set("dataTermino", dataTermino);
      if (areaId)      params.set("areaId",      areaId);
      if (politicaId)  params.set("politicaId",  politicaId);

      const res  = await fetch(`/api/relatorios/exportar?${params.toString()}`);
      if (!res.ok) { alert("Erro ao exportar. Tente novamente."); return; }

      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `demandas_${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Erro ao exportar. Tente novamente.");
    } finally {
      setExportando(false);
    }
  }

  const temFiltro = !!(dataInicio || dataTermino || areaId || politicaId);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

        {/* Data início */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500">Data início</label>
          <input
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        {/* Data término */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500">Data término</label>
          <input
            type="date"
            value={dataTermino}
            onChange={(e) => setDataTermino(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        {/* Área */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500">Área</label>
          <select
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white"
          >
            <option value="">Todas as áreas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.nome}</option>
            ))}
          </select>
        </div>

        {/* Política */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500">Política</label>
          <select
            value={politicaId}
            onChange={(e) => setPoliticaId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white"
          >
            <option value="">Todas as políticas</option>
            {politicas.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Ações */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {temFiltro && (
            <button
              onClick={limpar}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600
                border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <X className="h-3.5 w-3.5" /> Limpar
            </button>
          )}
          <button
            onClick={aplicar}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-white
              bg-blue-900 hover:bg-blue-800 rounded-lg font-medium transition-colors"
          >
            <Search className="h-3.5 w-3.5" /> Aplicar
          </button>
        </div>

        {podeExportar && (
          <button
            onClick={exportarCSV}
            disabled={exportando}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium
              border border-green-600 text-green-700 hover:bg-green-50
              rounded-lg transition-colors disabled:opacity-50"
          >
            {exportando
              ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Exportando...</>
              : <><Download className="h-3.5 w-3.5" /> Exportar CSV</>}
          </button>
        )}
      </div>
    </div>
  );
}
