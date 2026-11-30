import type { ReactNode } from "react";

import Image from "next/image";

/**
 * Layout das páginas públicas de autenticação.
 * A proteção (redirecionar usuário já logado) é feita pelo middleware,
 * não aqui — evitando chamadas HTTP internas do Next.js que causam 405.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="border-t w-full max-w-lg rounded-xl">
        <div className="text-center mt-2 mb-8">
          <div className="inline-flex items-center justify-center rounded-xl p-3 mb-6 shadow-lg">
                     <Image
                         src="/seduc_logo.png"
                         alt="Logo Governo de Mato Grosso"
                         width={440}
                         height={128}
                         className="h-20 w-auto object-contain"
                         priority
                       />
                   </div>
          <h1 className="text-lg font-bold text-white">
            {"SEC. ADJUNTA DE REGIME DE COLABORAÇÃO"}
          </h1>
          <p className="text-blue-200 text-sm mt-1">
            Sistema de Gestão de Demandas e Processos Institucionais (SGD)
          </p>
        </div>
        {children}
        <div className="text-center items-center mb-7 border-b rounded-xl">
         <p className="text-blue-100 items-end text-xs mb-3 mt-4">
            Núcleo EDUCA-MT
          </p>
        </div>
      </div>
    </div>
  );
}
