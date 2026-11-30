"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginacaoProps {
  pagina:       number;
  totalPaginas: number;
  total:        number;
}

export function Paginacao({ pagina, totalPaginas, total }: PaginacaoProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  if (totalPaginas <= 1) return null;

  function irPara(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("pagina", String(p));
    router.push(`${pathname}?${params.toString()}`);
  }

  // Gera array de páginas com elipses
  function paginas(): (number | "...")[] {
    if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    if (pagina <= 4)       return [1,2,3,4,5,"...",totalPaginas];
    if (pagina >= totalPaginas - 3) return [1,"...",totalPaginas-4,totalPaginas-3,totalPaginas-2,totalPaginas-1,totalPaginas];
    return [1,"...",pagina-1,pagina,pagina+1,"...",totalPaginas];
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm text-gray-500">
        {total} {total === 1 ? "demanda" : "demandas"} encontradas
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => irPara(pagina - 1)}
          disabled={pagina === 1}
          className="p-2 rounded-lg border border-gray-200 text-gray-500
            hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {paginas().map((p, idx) =>
          p === "..." ? (
            <span key={`e${idx}`} className="px-2 text-gray-400 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => irPara(p as number)}
              className={cn(
                "h-9 w-9 rounded-lg text-sm font-medium border transition-colors",
                p === pagina
                  ? "bg-blue-900 text-white border-blue-900"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => irPara(pagina + 1)}
          disabled={pagina === totalPaginas}
          className="p-2 rounded-lg border border-gray-200 text-gray-500
            hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
