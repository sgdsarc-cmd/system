import { Metadata }    from "next";
import { requireAuth } from "@/lib/auth/session";
import { DemandaForm } from "@/components/forms/demanda-form";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = { title: "Nova Demanda" };

export default async function NovaDemandaPage() {
  await requireAuth(); // protege a página server-side

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 p-2 rounded-lg">
          <ClipboardList className="h-10 w-10 text-blue-900" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">NOVA DEMANDA</h1>
          <p className="text-gray-500 text-sm">
            Preencha todos os campos obrigatórios para registrar uma nova Demanda.
          </p>
        </div>
      </div>

      <DemandaForm />
    </div>
  );
}
