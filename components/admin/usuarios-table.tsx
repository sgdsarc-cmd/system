"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck, UserCheck, UserX,
  ChevronDown, Loader2, Eye,
} from "lucide-react";
import { ROLE_LABELS, formatarData, cn } from "@/lib/utils";
import { Role } from "@prisma/client";
import Link from "next/link";

interface Usuario {
  id:        number;
  nome:      string;
  email:     string;
  cpf:       string;
  contato:   string | null;
  role:      Role;
  ativo:     boolean;
  createdAt: string;
  area:      { id: number; descricao: string };
  nivel:     { id: number; descricao: string; valor: number };
  _count:    { demandas: number };
}

interface UsuariosTableProps {
  usuarios:     Usuario[];
  usuarioLogId: number;
}

const ROLES: Role[] = ["ADMIN", "GESTOR", "ANALISTA", "USUARIO"];

const ROLE_COLORS: Record<Role, string> = {
  ADMIN:    "bg-red-100 text-red-700",
  GESTOR:   "bg-purple-100 text-purple-700",
  ANALISTA: "bg-blue-100 text-blue-700",
  USUARIO:  "bg-gray-100 text-gray-600",
};

export function UsuariosTable({ usuarios, usuarioLogId }: UsuariosTableProps) {
  const router  = useRouter();
  const [loading, setLoading] = useState<Record<number, boolean>>({});

  async function alterarRole(id: number, role: Role) {
    setLoading((p) => ({ ...p, [id]: true }));
    try {
      const res  = await fetch(`/api/users/${id}/role`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ role }),
      });
      const json = await res.json();
      if (json.success) router.refresh();
      else alert(json.error);
    } finally {
      setLoading((p) => ({ ...p, [id]: false }));
    }
  }

  async function toggleAtivo(id: number) {
    setLoading((p) => ({ ...p, [id]: true }));
    try {
      const res  = await fetch(`/api/users/${id}/toggle`, { method: "PATCH" });
      const json = await res.json();
      if (json.success) router.refresh();
      else alert(json.error);
    } finally {
      setLoading((p) => ({ ...p, [id]: false }));
    }
  }

  if (!usuarios.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-16 text-center">
        <p className="text-gray-400 text-sm">Nenhum usuário encontrado.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-5 py-3 font-medium text-gray-600">Usuário</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Área / Nível</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Role</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Demandas</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {usuarios.map((u) => {
              const isMe  = u.id === usuarioLogId;
              const busy  = loading[u.id];

              return (
                <tr key={u.id} className={cn(
                  "transition-colors",
                  !u.ativo && "opacity-50 bg-gray-50",
                  u.ativo  && "hover:bg-gray-50"
                )}>
                  {/* Usuário */}
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-900">{u.nome}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                    <p className="text-xs text-gray-400 font-mono">{u.cpf}</p>
                  </td>

                  {/* Área / Nível */}
                  <td className="px-4 py-3">
                    <p className="text-gray-700">{u.area.descricao}</p>
                    <p className="text-xs text-gray-400">{u.nivel.descricao}</p>
                  </td>

                  {/* Role */}
                  <td className="px-4 py-3">
                    {isMe ? (
                      <span className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium",
                        ROLE_COLORS[u.role]
                      )}>
                        <ShieldCheck className="h-3 w-3" />
                        {ROLE_LABELS[u.role]}
                      </span>
                    ) : (
                      <div className="relative inline-block">
                        <select
                          value={u.role}
                          disabled={busy}
                          onChange={(e) => alterarRole(u.id, e.target.value as Role)}
                          className={cn(
                            "appearance-none pl-2.5 pr-7 py-1 rounded-full text-xs font-medium",
                            "border border-transparent cursor-pointer",
                            "focus:outline-none focus:ring-2 focus:ring-blue-900",
                            "disabled:opacity-50",
                            ROLE_COLORS[u.role]
                          )}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none" />
                      </div>
                    )}
                  </td>

                  {/* Demandas */}
                  <td className="px-4 py-3 text-center">
                    <span className="text-gray-700 font-medium">{u._count.demandas}</span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium",
                      u.ativo
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    )}>
                      {u.ativo ? (
                        <><UserCheck className="h-3 w-3" /> Ativo</>
                      ) : (
                        <><UserX className="h-3 w-3" /> Inativo</>
                      )}
                    </span>
                  </td>

                  {/* Ações */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/usuarios/${u.id}`}
                        className="p-1.5 text-gray-400 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Ver detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>

                      {!isMe && (
                        <button
                          onClick={() => toggleAtivo(u.id)}
                          disabled={busy}
                          title={u.ativo ? "Desativar usuário" : "Ativar usuário"}
                          className={cn(
                            "p-1.5 rounded-lg transition-colors disabled:opacity-50",
                            u.ativo
                              ? "text-gray-400 hover:text-red-600 hover:bg-red-50"
                              : "text-gray-400 hover:text-green-600 hover:bg-green-50"
                          )}
                        >
                          {busy
                            ? <Loader2 className="h-4 w-4 animate-spin" />
                            : u.ativo
                              ? <UserX className="h-4 w-4" />
                              : <UserCheck className="h-4 w-4" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
