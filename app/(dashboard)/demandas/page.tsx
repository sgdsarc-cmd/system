import { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAuth } from "@/lib/auth/session";
import { listarDemandas, buscarStatusTodos } from "@/lib/services/demanda.service";
import { DemandaCard }    from "@/components/demandas/demanda-card";
import { FiltrosDemanda } from "@/components/demandas/filtros-demanda";
import { Paginacao }      from "@/components/shared/paginacao";
import { ClipboardList }  from "lucide-react";

export const metadata: Metadata = { title: "Demandas" };

interface PageProps {
  searchParams: {
    pagina?:      string;
    busca?:       string;
    statusId?:    string;
    politicaId?:  string;
    dataInicio?:  string;
    dataTermino?: string;
  };
}

export default async function DemandasPage({ searchParams }: PageProps) {
  const user = await requireAuth();

  const pagina     = parseInt(searchParams.pagina ?? "1");
  const statusList = await buscarStatusTodos();

  const { items, total, totalPaginas } = await listarDemandas({
    pagina,
    busca:        searchParams.busca,
    statusId:     searchParams.statusId ? parseInt(searchParams.statusId) : undefined,
    politicaId:   searchParams.politicaId ? parseInt(searchParams.politicaId) : undefined,
    dataInicio:   searchParams.dataInicio,
    dataTermino:  searchParams.dataTermino,
    userId:       user.role === "USUARIO" ? parseInt(user.id) : undefined,
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">DEMANDAS INSTITUCIONAIS</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Gestão de demandas da Secretaria Adj. de Regime de Colaboração
          </p>
        </div>
        <Link
          href="/demandas/nova"
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white
            font-medium px-4 py-2.5 rounded-lg text-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova Demanda
        </Link>
      </div>

      {/* Filtros */}
      <FiltrosDemanda statusList={statusList} />

      {/* Listagem */}
      {items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-16 text-center">
          <ClipboardList className="h-12 w-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">Nenhuma demanda encontrada.</p>
          <p className="text-gray-400 text-sm mt-1">
            Ajuste os filtros ou{" "}
            <Link href="/demandas/nova" className="text-blue-900 hover:underline">
              crie uma nova demanda
            </Link>
            .
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {items.map((d) => (
              <DemandaCard key={d.id} demanda={d as any} />
            ))}
          </div>
          <Paginacao
            pagina={pagina}
            totalPaginas={totalPaginas}
            total={total}
          />
        </>
      )}
    </div>
  );
}
