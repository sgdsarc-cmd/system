import { Metadata }       from "next";
import { requireAuth }    from "@/lib/auth/session";
import { prisma }         from "@/lib/db/prisma";
import { PerfilForm }     from "@/components/perfil/perfil-form";
import { AlterarSenhaForm } from "@/components/perfil/alterar-senha-form";
import { ROLE_LABELS, formatarData } from "@/lib/utils";
import { User, Shield, Clock } from "lucide-react";

export const metadata: Metadata = { title: "Meu Perfil" };

export default async function PerfilPage() {
  const session = await requireAuth();

  const user = await prisma.user.findUnique({
    where:  { id: parseInt(session.id) },
    select: {
      id:        true,
      nome:      true,
      email:     true,
      cpf:       true,
      contato:   true,
      role:      true,
      createdAt: true,
      area:      { select: { descricao: true } },
      nivel:     { select: { descricao: true } },
      _count:    { select: { demandas: true } },
    },
  });

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Meu Perfil</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Gerencie suas informações pessoais e segurança da conta
        </p>
      </div>

      {/* Cards de info */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <User className="h-5 w-5 text-blue-900 mx-auto mb-1" />
          <p className="text-xs text-gray-400">Perfil</p>
          <p className="text-sm font-semibold text-gray-900">{ROLE_LABELS[user.role]}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <Shield className="h-5 w-5 text-purple-700 mx-auto mb-1" />
          <p className="text-xs text-gray-400">Área</p>
          <p className="text-sm font-semibold text-gray-900 truncate">{user.area.descricao}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <Clock className="h-5 w-5 text-green-700 mx-auto mb-1" />
          <p className="text-xs text-gray-400">Demandas</p>
          <p className="text-sm font-semibold text-gray-900">{user._count.demandas}</p>
        </div>
      </div>

      {/* Dados fixos (não editáveis) */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 border-b pb-3 mb-4">
          Dados da conta
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">E-mail</p>
            <p className="text-gray-700 font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">CPF</p>
            <p className="text-gray-700 font-medium font-mono">{user.cpf}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Nível</p>
            <p className="text-gray-700 font-medium">{user.nivel.descricao}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Membro desde</p>
            <p className="text-gray-700 font-medium">{formatarData(user.createdAt)}</p>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-4">
          Para alterar e-mail ou CPF, entre em contato com o administrador do sistema.
        </p>
      </div>

      {/* Editar nome e contato */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 border-b pb-3 mb-4">
          Editar informações
        </h2>
        <PerfilForm
          defaultValues={{
            nome:    user.nome,
            contato: user.contato ?? "",
          }}
        />
      </div>

      {/* Alterar senha */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 border-b pb-3 mb-4">
          Alterar senha
        </h2>
        <AlterarSenhaForm />
      </div>
    </div>
  );
}
