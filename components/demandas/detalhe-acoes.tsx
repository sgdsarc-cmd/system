"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit, RefreshCw } from "lucide-react";
import { AlterarStatusModal } from "./alterar-status-modal";
import { TipoStatus } from "@prisma/client";

interface Status { id: number; tipo: TipoStatus; }

interface DetalheAcoesProps {
  demandaId:          number;
  statusAtual:        Status;
  statusList:         Status[];
  podeEditar:         boolean;
  podeAlterarStatus:  boolean;
}

export function DetalheAcoes({
  demandaId,
  statusAtual,
  statusList,
  podeEditar,
  podeAlterarStatus,
}: DetalheAcoesProps) {
  const [modalAberto, setModalAberto] = useState(false);

  return (
    <>
      <div className="flex gap-2 shrink-0">
        {podeEditar && (
          <Link
            href={`/demandas/${demandaId}/editar`}
            className="flex items-center gap-1.5 px-3 py-2 border border-gray-300
              rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Edit className="h-4 w-4" />
            Editar
          </Link>
        )}

        {podeAlterarStatus && (
          <button
            onClick={() => setModalAberto(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-900
              hover:bg-blue-800 text-white rounded-lg text-sm transition-colors font-medium"
          >
            <RefreshCw className="h-4 w-4" />
            Status
          </button>
        )}
      </div>

      {modalAberto && (
        <AlterarStatusModal
          demandaId={demandaId}
          statusAtual={statusAtual}
          statusList={statusList}
          onClose={() => setModalAberto(false)}
        />
      )}
    </>
  );
}
