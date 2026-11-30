import { Metadata }     from "next";
import { requireRole }  from "@/lib/auth/session";
import { prisma }       from "@/lib/db/prisma";
import { Prisma }       from "@prisma/client";
import { calcularPaginacao } from "@/lib/utils";
import { UsuariosTable }    from "@/components/admin/usuarios-table";
import { FiltrosUsuario }   from "@/components/admin/filtros-usuario";
import { Paginacao }        from "@/components/shared/paginacao";
import { Users }            from "lucide-react";

export const metadata: Metadata = { title: "Usuários" };

interface PageProps {
  searchParams: {
    pagina?: string; busca?: string;
    role?: string;   ativo?: string;
  };
}

export default async function UsuariosPage({ searchParams }: PageProps) {
  const admin = await requireRole("ADMIN", "GESTOR");

  const pagina = parseInt(searchParams.pagina ?? "1");
  const { skip, take } = calcularPaginacao(pagina, 10);

  const where: Prisma.UserWhereInput = {
    ...(searchParams.busca && {
      OR: [
        { nome:  { contains: searchParams.busca, mode: "insensitive" } },
        { email: { contains: searchParams.busca, mode: "insensitive" } },
        { cpf:   { contains: searchParams.busca, mode: "insensitive" } },
      ],
    }),
    ...(searchParams.role  && { role: searchParams.role as any }),
    ...(searchParams.ativo && { ativo: searchParams.ativo === "true" }),
  };

  const [usuarios, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { nome: "asc" },
      select: {
        id:        true,
        nome:      true,
        email:     true,
        cpf:       true,
        contato:   true,
        role:      true,
        ativo:     true,
        createdAt: true,
        area:      { select: { id: true, descricao: true } },
        nivel:     { select: { id: true, descricao: true, valor: true } },
        _count:    { select: { demandas: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPaginas = Math.ceil(total / take);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Users className="h-5 w-5 text-blue-900" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Usuários</h1>
            <p className="text-gray-500 text-sm">{total} usuário(s) cadastrado(s)</p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <FiltrosUsuario />

      {/* Tabela */}
      <UsuariosTable
        usuarios={usuarios as any}
        usuarioLogId={parseInt(admin.id)}
      />

      {/* Paginação */}
      <Paginacao pagina={pagina} totalPaginas={totalPaginas} total={total} />
    </div>
  );
}
