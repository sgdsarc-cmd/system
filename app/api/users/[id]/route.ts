import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/lib/auth/session";
import { userUpdateSchema } from "@/lib/validations/schemas";

const selectCompleto = {
  id:        true,
  nome:      true,
  email:     true,
  cpf:       true,
  contato:   true,
  role:      true,
  ativo:     true,
  createdAt: true,
  updatedAt: true,
  area:      { select: { id: true, descricao: true } },
  nivel:     { select: { id: true, descricao: true, valor: true } },
  _count:    { select: { demandas: true, demandasAtrib: true } },
};

// GET /api/users/[id]
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("ADMIN", "GESTOR");
    const id = parseInt(params.id);

    const user = await prisma.user.findUnique({
      where:  { id },
      select: selectCompleto,
    });

    if (!user)
      return NextResponse.json(
        { success: false, error: "Usuário não encontrado." },
        { status: 404 }
      );

    return NextResponse.json({ success: true, data: user });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    if (err.message === "FORBIDDEN")
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}

// PUT /api/users/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("ADMIN");
    const id   = parseInt(params.id);
    const body = await req.json();

    const parsed = userUpdateSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: "Dados inválidos.", issues: parsed.error.flatten() },
        { status: 422 }
      );

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user)
      return NextResponse.json(
        { success: false, error: "Usuário não encontrado." },
        { status: 404 }
      );

    const atualizado = await prisma.user.update({
      where:  { id },
      data:   parsed.data,
      select: selectCompleto,
    });

    return NextResponse.json({ success: true, data: atualizado });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    if (err.message === "FORBIDDEN")
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });
    console.error("[PUT /api/users/:id]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
