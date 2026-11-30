"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Search, X } from "lucide-react";
import { ROLE_LABELS } from "@/lib/utils";

const ROLES = ["ADMIN", "GESTOR", "ANALISTA", "USUARIO"] as const;

export function FiltrosUsuario() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const [busca, setBusca]   = useState(searchParams.get("busca") ?? "");
  const [role,  setRole]    = useState(searchParams.get("role")  ?? "");
  const [ativo, setAtivo]   = useState(searchParams.get("ativo") ?? "");

  const aplicar = useCallback(() => {
    const params = new URLSearchParams();
    if (busca) params.set("busca", busca);
    if (role)  params.set("role",  role);
    if (ativo) params.set("ativo", ativo);
    params.set("pagina", "1");
    router.push(`${pathname}?${params.toString()}`);
  }, [busca, role, ativo, pathname, router]);

  const limpar = useCallback(() => {
    setBusca(""); setRole(""); setAtivo("");
    router.push(pathname);
  }, [pathname, router]);

  const temFiltro = !!(busca || role || ativo);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && aplicar()}
            placeholder="Nome, e-mail ou CPF..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        {/* Role */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white text-gray-700"
        >
          <option value="">Todos os perfis</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
          ))}
        </select>

        {/* Status */}
        <select
          value={ativo}
          onChange={(e) => setAtivo(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white text-gray-700"
        >
          <option value="">Todos os status</option>
          <option value="true">Ativos</option>
          <option value="false">Inativos</option>
        </select>
      </div>

      <div className="flex gap-2 justify-end mt-3">
        {temFiltro && (
          <button
            onClick={limpar}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-600
              hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <X className="h-3.5 w-3.5" /> Limpar
          </button>
        )}
        <button
          onClick={aplicar}
          className="flex items-center gap-1.5 px-4 py-2 text-sm text-white
            bg-blue-900 hover:bg-blue-800 rounded-lg font-medium"
        >
          <Search className="h-3.5 w-3.5" /> Buscar
        </button>
      </div>
    </div>
  );
}
