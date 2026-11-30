import { Metadata }          from "next";
import { notFound }           from "next/navigation";
import { requireAuth, isAnalistaOrAbove } from "@/lib/auth/session";
import { buscarDemandaPorId } from "@/lib/services/demanda.service";
import { DemandaForm }        from "@/components/forms/demanda-form";
import { Edit }               from "lucide-react";

export const metadata: Metadata = { title: "Editar Demanda" };

export default async function EditarDemandaPage(
  { params }: { params: { id: string } }
) {
  const user    = await requireAuth();
  const id      = parseInt(params.id);
  const demanda = await buscarDemandaPorId(id);

  if (!demanda) notFound();

  // Apenas criador ou analista+ podem editar
  const ehCriador = demanda.userId === parseInt(user.id);
  if (!ehCriador && !isAnalistaOrAbove(user.role)) notFound();

  // Demanda encerrada não pode ser editada por usuário comum
  if (
    ["FINALIZADO","REPROVADO"].includes(demanda.status.tipo) &&
    !isAnalistaOrAbove(user.role)
  ) notFound();

  // Monta defaultValues para preencher o formulário
  const defaultValues = {
    titulo:               demanda.titulo,
    objetivo:             demanda.objetivo,
    justificativa:        demanda.justificativa,
    canalUtilizado:       demanda.canalUtilizado,
    entregasVerificaveis: demanda.entregasVerificaveis,
    dataInicio:           demanda.dataInicio.toISOString().split("T")[0] as any,
    dataTermino:          demanda.dataTermino.toISOString().split("T")[0] as any,
    orientacoes:          demanda.orientacoes ?? "",
    politicaId:           demanda.politicaId,
    programaId:           demanda.programaId,
    tipoAbrangencia:      demanda.abrangencia.tipo as any,
    municipioId:          demanda.abrangencia.municipioId ?? undefined,
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 p-2 rounded-lg">
          <Edit className="h-5 w-5 text-blue-900" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Demanda</h1>
          <p className="text-sm text-gray-500">
            #{demanda.id} — {demanda.titulo}
          </p>
        </div>
      </div>

      <DemandaForm demandaId={id} defaultValues={defaultValues} />
    </div>
  );
}
