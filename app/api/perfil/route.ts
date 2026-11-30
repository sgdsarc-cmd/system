import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import { z } from "zod";

const perfilSchema = z.object({
  nome:    z.string().min(3, "Nome deve ter no mínimo 3 caracteres.").max(150),
  contato: z
    .string()
    .regex(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/, "Contato inválido.")
    .optional()
    .or(z.literal("")),
});

// GET /api/perfil — dados do usuário logado
export async function GET() {
  try {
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
        ativo:     true,
        createdAt: true,
        area:      { select: { id: true, descricao: true } },
        nivel:     { select: { id: true, descricao: true, valor: true } },
        _count:    { select: { demandas: true } },
      },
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
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}

// PUT /api/perfil — atualiza nome e contato do próprio perfil
export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body    = await req.json();

    const parsed = perfilSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: "Dados inválidos.", issues: parsed.error.flatten() },
        { status: 422 }
      );

    const atualizado = await prisma.user.update({
      where:  { id: parseInt(session.id) },
      data: {
        nome:    parsed.data.nome.trim(),
        contato: parsed.data.contato?.trim() || null,
      },
      select: {
        id: true, nome: true, email: true,
        cpf: true, contato: true, role: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Perfil atualizado com sucesso.",
      data:    atualizado,
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[PUT /api/perfil]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
