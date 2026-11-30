import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireRole, getCurrentUser } from "@/lib/auth/session";
import { z } from "zod";

const bodySchema = z.object({
  role: z.enum(["ADMIN", "GESTOR", "ANALISTA", "USUARIO"]),
});

// PATCH /api/users/[id]/role
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireRole("ADMIN");
    const id    = parseInt(params.id);

    // Admin não pode rebaixar a si mesmo
    if (parseInt(admin.id) === id) {
      return NextResponse.json(
        { success: false, error: "Você não pode alterar seu próprio role." },
        { status: 422 }
      );
    }

    const body   = await req.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: "Role inválido." },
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
      data:   { role: parsed.data.role },
      select: { id: true, nome: true, email: true, role: true },
    });

    return NextResponse.json({
      success: true,
      message: `Role de ${atualizado.nome} atualizado para ${atualizado.role}.`,
      data:    atualizado,
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    if (err.message === "FORBIDDEN")
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });
    console.error("[PATCH /api/users/:id/role]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
