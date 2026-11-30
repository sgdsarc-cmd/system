import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/lib/auth/session";

// PATCH /api/users/[id]/toggle — ativa ou desativa o usuário
export async function PATCH(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireRole("ADMIN");
    const id    = parseInt(params.id);

    // Admin não pode desativar a si mesmo
    if (parseInt(admin.id) === id) {
      return NextResponse.json(
        { success: false, error: "Você não pode desativar sua própria conta." },
        { status: 422 }
      );
    }

    const user = await prisma.user.findUnique({
      where:  { id },
      select: { id: true, ativo: true, nome: true },
    });

    if (!user)
      return NextResponse.json(
        { success: false, error: "Usuário não encontrado." },
        { status: 404 }
      );

    const atualizado = await prisma.user.update({
      where:  { id },
      data:   { ativo: !user.ativo },
      select: { id: true, nome: true, email: true, ativo: true },
    });

    return NextResponse.json({
      success: true,
      message: `${atualizado.nome} foi ${atualizado.ativo ? "ativado" : "desativado"} com sucesso.`,
      data:    atualizado,
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    if (err.message === "FORBIDDEN")
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });
    console.error("[PATCH /api/users/:id/toggle]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
