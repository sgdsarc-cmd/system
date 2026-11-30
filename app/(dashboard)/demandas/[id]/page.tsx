import { Metadata }       from "next";
import { notFound }        from "next/navigation";
import Link                from "next/link";
import { requireAuth }     from "@/lib/auth/session";
import { buscarDemandaPorId, buscarStatusTodos } from "@/lib/services/demanda.service";
import { StatusBadge }     from "@/components/demandas/status-badge";
import { HistoricoTimeline } from "@/components/demandas/historico-timeline";
import { DetalheAcoes }    from "@/components/demandas/detalhe-acoes";
import {
  formatarData,
  ABRANGENCIA_LABELS,
} from "@/lib/utils";
import {
  ArrowLeft, Calendar, MapPin, User,
  BookOpen, Layers, Hash, FileText,
} from "lucide-react";

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const demanda = await buscarDemandaPorId(parseInt(params.id));
  return { title: demanda ? `#${demanda.id} — ${demanda.titulo}` : "Demanda" };
}

export default async function DetalheDemandaPage(
  { params }: { params: { id: string } }
) {
  const user    = await requireAuth();
  const id      = parseInt(params.id);
  const demanda = await buscarDemandaPorId(id);

  if (!demanda) notFound();

  // Usuário comum só acessa suas próprias demandas
  if (user.role === "USUARIO" && demanda.userId !== parseInt(user.id)) notFound();

  const statusList = await buscarStatusTodos();
  const podeEditar =
    (demanda.userId === parseInt(user.id) &&
      !["FINALIZADO","REPROVADO"].includes(demanda.status.tipo)) ||
    ["ADMIN","GESTOR","ANALISTA"].includes(user.role);

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* Cabeçalho */}
      <div className="flex items-start gap-4">
        <Link
          href="/demandas"
          className="mt-1 p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-mono text-gray-400">#{demanda.id}</span>
            <StatusBadge tipo={demanda.status.tipo} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 leading-snug">
            {demanda.titulo}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Criada por <strong>{demanda.user.nome}</strong> em{" "}
            {formatarData(demanda.createdAt)}
          </p>
        </div>

        {/* Ações (editar / alterar status) — componente client */}
        <DetalheAcoes
          demandaId={demanda.id}
          statusAtual={demanda.status as any}
          statusList={statusList as any}
          podeEditar={podeEditar}
          podeAlterarStatus={["ADMIN","GESTOR","ANALISTA"].includes(user.role)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-5">

          {/* Objetivo */}
          <Secao titulo="Objetivo" icone={<FileText className="h-4 w-4" />}>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {demanda.objetivo}
            </p>
          </Secao>

          {/* Justificativa */}
          <Secao titulo="Justificativa" icone={<BookOpen className="h-4 w-4" />}>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {demanda.justificativa}
            </p>
          </Secao>

          {/* Entregas */}
          <Secao titulo="Entregas Verificáveis" icone={<Layers className="h-4 w-4" />}>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {demanda.entregasVerificaveis}
            </p>
          </Secao>

          {/* Orientações */}
          {demanda.orientacoes && (
            <Secao titulo="Orientações" icone={<Hash className="h-4 w-4" />}>
              <p className="text-sm text-gray-700 leading-relaxed">
                {demanda.orientacoes}
              </p>
            </Secao>
          )}

          {/* Histórico */}
          <Secao titulo="Histórico de Movimentações" icone={<Calendar className="h-4 w-4" />}>
            <HistoricoTimeline historico={demanda.historico as any} />
          </Secao>
        </div>

        {/* Coluna lateral */}
        <div className="space-y-5">

          {/* Metadados */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Informações
            </h3>

            <InfoItem
              label="Canal Utilizado"
              value={demanda.canalUtilizado}
              icone={<Hash className="h-3.5 w-3.5" />}
            />
            <InfoItem
              label="Política"
              value={demanda.politica.nome}
              icone={<BookOpen className="h-3.5 w-3.5" />}
            />
            <InfoItem
              label="Programa"
              value={demanda.programa.nome}
              icone={<Layers className="h-3.5 w-3.5" />}
            />
            <InfoItem
              label="Abrangência"
              value={
                demanda.abrangencia.municipio?.nome ??
                ABRANGENCIA_LABELS[demanda.abrangencia.tipo]
              }
              icone={<MapPin className="h-3.5 w-3.5" />}
            />
            {demanda.abrangencia.municipio && (
              <InfoItem
                label="DRE"
                value={(demanda.abrangencia.municipio as any).dre?.nome ?? "—"}
                icone={<MapPin className="h-3.5 w-3.5" />}
              />
            )}
            <InfoItem
              label="Período"
              value={`${formatarData(demanda.dataInicio)} → ${formatarData(demanda.dataTermino)}`}
              icone={<Calendar className="h-3.5 w-3.5" />}
            />
            <InfoItem
              label="Responsável"
              value={demanda.responsavel?.nome ?? "Não atribuído"}
              icone={<User className="h-3.5 w-3.5" />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-componentes ───────────────────────────────────────────────────────────

function Secao({
  titulo, icone, children,
}: {
  titulo: string; icone: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-4 pb-3 border-b">
        <span className="text-blue-900">{icone}</span>
        {titulo}
      </h2>
      {children}
    </div>
  );
}

function InfoItem({
  label, value, icone,
}: {
  label: string; value: string; icone: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm text-gray-800 font-medium flex items-center gap-1.5">
        <span className="text-gray-400">{icone}</span>
        {value}
      </p>
    </div>
  );
}
