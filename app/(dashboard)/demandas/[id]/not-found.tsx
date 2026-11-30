import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function DemandaNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <FileQuestion className="h-16 w-16 text-gray-300 mb-4" />
      <h2 className="text-xl font-bold text-gray-900 mb-2">Demanda não encontrada</h2>
      <p className="text-gray-500 text-sm mb-6">
        A demanda que você procura não existe ou você não tem permissão para acessá-la.
      </p>
      <Link
        href="/demandas"
        className="bg-blue-900 hover:bg-blue-800 text-white font-medium
          px-6 py-2.5 rounded-lg text-sm transition-colors"
      >
        Voltar para Demandas
      </Link>
    </div>
  );
}
