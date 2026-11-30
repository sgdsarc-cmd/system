import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/lib/auth/session";
import { calcularPaginacao } from "@/lib/utils";
import { Prisma } from "@prisma/client";

// GET /api/users — listagem paginada (somente ADMIN)
export async function GET(req: NextRequest) {
  try {
    await requireRole("ADMIN", "GESTOR");

    const { searchParams } = req.nextUrl;
    const pagina   = parseInt(searchParams.get("pagina")  ?? "1");
    const busca    = searchParams.get("busca")  ?? "";
    const role     = searchParams.get("role")   ?? "";
    const ativo    = searchParams.get("ativo");

    const { skip, take } = calcularPaginacao(pagina, 10);

    const where: Prisma.UserWhereInput = {
      ...(busca && {
        OR: [
          { nome:  { contains: busca, mode: "insensitive" } },
          { email: { contains: busca, mode: "insensitive" } },
          { cpf:   { contains: busca, mode: "insensitive" } },
        ],
      }),
      ...(role  && { role: role as any }),
      ...(ativo !== null && ativo !== undefined && {
        ativo: ativo === "true",
      }),
    };

    const [items, total] = await Promise.all([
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

    return NextResponse.json({
      success: true,
      data: {
        items,
        total,
        pagina,
        totalPaginas: Math.ceil(total / take),
        itensPorPagina: take,
      },
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    if (err.message === "FORBIDDEN")
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });
    console.error("[GET /api/users]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
