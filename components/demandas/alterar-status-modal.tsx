"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X, RefreshCw } from "lucide-react";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import { TipoStatus } from "@prisma/client";

interface Status { id: number; tipo: TipoStatus; }

interface AlterarStatusModalProps {
  demandaId:    number;
  statusAtual:  Status;
  statusList:   Status[];
  onClose:      () => void;
}

export function AlterarStatusModal({
  demandaId,
  statusAtual,
  statusList,
  onClose,
}: AlterarStatusModalProps) {
  const router = useRouter();
  const [statusSelecionado, setStatusSelecionado] = useState<number>(statusAtual.id);
  const [observacao, setObservacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSalvar() {
    if (statusSelecionado === statusAtual.id) {
      onClose();
      return;
    }

    setErro("");
    setLoading(true);
    try {
      const res = await fetch(`/api/demandas/${demandaId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusId: statusSelecionado, observacao }),
      });
      const json = await res.json();

      if (!json.success) {
        setErro(json.error ?? "Erro ao alterar status.");
        return;
      }

      router.refresh();
      onClose();
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    /* Overlay */
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-blue-900" />
            <h2 className="font-semibold text-gray-900">Alterar Status</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {erro && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
              {erro}
            </div>
          )}

          <div>
            <p className="text-xs text-gray-500 mb-1">Status atual</p>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[statusAtual.tipo]}`}>
              {STATUS_LABELS[statusAtual.tipo]}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Novo status <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {statusList.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusSelecionado(s.id)}
                  disabled={s.id === statusAtual.id}
                  className={[
                    "px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all",
                    "disabled:opacity-40 disabled:cursor-not-allowed",
                    statusSelecionado === s.id && s.id !== statusAtual.id
                      ? "border-blue-900 bg-blue-50 text-blue-900"
                      : "border-gray-200 text-gray-600 hover:border-gray-300",
                  ].join(" ")}
                >
                  {STATUS_LABELS[s.tipo]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Observação{" "}
              <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <textarea
              rows={3}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              maxLength={500}
              placeholder="Descreva o motivo da alteração..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent
                placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm
              font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSalvar}
            disabled={loading || statusSelecionado === statusAtual.id}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-900
              hover:bg-blue-800 text-white font-medium px-4 py-2 rounded-lg text-sm
              transition-colors disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Salvando..." : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
