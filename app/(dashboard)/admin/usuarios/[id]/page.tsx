import { Metadata }    from "next";
import { notFound }    from "next/navigation";
import Link            from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma }      from "@/lib/db/prisma";
import {
  formatarData, ROLE_LABELS, STATUS_LABELS, STATUS_COLORS,
} from "@/lib/utils";
import {
  ArrowLeft, Mail, Phone, Hash,
  Layers, BookOpen, Calendar,
} from "lucide-react";

export const metadata: Metadata = { title: "Detalhe do Usuário" };

export default async function DetalheUsuarioPage(
  { params }: { params: { id: string } }
) {
  await requireRole("ADMIN", "GESTOR");

  const user = await prisma.user.findUnique({
    where:  { id: parseInt(params.id) },
    select: {
      id:        true,
      nome:      true,
      email:     true,
      cpf:       true,
      contato:   true,
      role:      true,
      ativo:     true,
      createdAt: true,
      area:      { select: { descricao: true } },
      nivel:     { select: { descricao: true } },
      demandas: {
        take:    5,
        orderBy: { createdAt: "desc" },
        include: { status: true },
      },
      _count: { select: { demandas: true } },
    },
  });

  if (!user) notFound();

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/usuarios"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{user.nome}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium
              ${user.ativo ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {user.ativo ? "Ativo" : "Inativo"}
            </span>
            <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-medium">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Dados pessoais */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b pb-3">
            Dados Pessoais
          </h2>
          <InfoRow icon={<Mail className="h-4 w-4" />}    label="E-mail"   value={user.email} />
          <InfoRow icon={<Hash className="h-4 w-4" />}    label="CPF"      value={user.cpf} />
          <InfoRow icon={<Phone className="h-4 w-4" />}   label="Contato"  value={user.contato ?? "—"} />
          <InfoRow icon={<Layers className="h-4 w-4" />}  label="Área"     value={user.area.descricao} />
          <InfoRow icon={<BookOpen className="h-4 w-4" />} label="Nível"   value={user.nivel.descricao} />
          <InfoRow icon={<Calendar className="h-4 w-4" />} label="Cadastro" value={formatarData(user.createdAt)} />
        </div>

        {/* Estatísticas */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b pb-3 mb-4">
            Atividade
          </h2>
          <div className="text-center py-4">
            <p className="text-4xl font-bold text-blue-900">{user._count.demandas}</p>
            <p className="text-sm text-gray-500 mt-1">demandas criadas</p>
          </div>
        </div>
      </div>

      {/* Últimas demandas */}
      {user.demandas.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide border-b pb-3 mb-4">
            Últimas Demandas
          </h2>
          <div className="space-y-2">
            {user.demandas.map((d) => (
              <Link
                key={d.id}
                href={`/demandas/${d.id}`}
                className="flex items-center justify-between p-3 rounded-lg
                  hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    <span className="text-gray-400 font-mono text-xs mr-2">#{d.id}</span>
                    {d.titulo}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatarData(d.createdAt)}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                  ${STATUS_COLORS[d.status.tipo]}`}>
                  {STATUS_LABELS[d.status.tipo]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }: {
  icon: React.ReactNode; label: string; value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-gray-400 mt-0.5">{icon}</span>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm text-gray-800 font-medium">{value}</p>
      </div>
    </div>
  );
}
