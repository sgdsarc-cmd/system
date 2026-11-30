import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth, isAnalistaOrAbove } from "@/lib/auth/session";
import { demandaSchema } from "@/lib/validations/schemas";

const includeCompleto = {
  user:        { select: { id: true, nome: true, email: true } },
  responsavel: { select: { id: true, nome: true, email: true } },
  status:      true,
  politica:    true,
  programa:    true,
  abrangencia: { include: { municipio: { include: { dre: true } } } },
  historico: {
    orderBy: { createdAt: "desc" as const },
    include: { user: { select: { id: true, nome: true } } },
  },
};

// ── GET /api/demandas/[id] ────────────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const id = parseInt(params.id);

    const demanda = await prisma.demanda.findUnique({
      where: { id },
      include: includeCompleto,
    });

    if (!demanda)
      return NextResponse.json({ success: false, error: "Demanda não encontrada." }, { status: 404 });

    // Usuário comum só acessa sua própria demanda
    if (user.role === "USUARIO" && demanda.userId !== parseInt(user.id))
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });

    return NextResponse.json({ success: true, data: demanda });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}

// ── PUT /api/demandas/[id] ────────────────────────────────────────────────────
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const id = parseInt(params.id);

    const demanda = await prisma.demanda.findUnique({ where: { id } });
    if (!demanda)
      return NextResponse.json({ success: false, error: "Demanda não encontrada." }, { status: 404 });

    // Apenas o criador ou analistas+ podem editar
    const ehCriador = demanda.userId === parseInt(user.id);
    if (!ehCriador && !isAnalistaOrAbove(user.role))
      return NextResponse.json({ success: false, error: "Acesso negado." }, { status: 403 });

    // Demanda finalizada/reprovada não pode ser editada por usuário comum
    const statusAtual = await prisma.status.findUnique({ where: { id: demanda.statusId } });
    if (
      statusAtual &&
      ["FINALIZADO", "REPROVADO"].includes(statusAtual.tipo) &&
      !isAnalistaOrAbove(user.role)
    ) {
      return NextResponse.json(
        { success: false, error: "Demanda encerrada não pode ser editada." },
        { status: 422 }
      );
    }

    const body = await req.json();
    const parsed = demandaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dados inválidos.", issues: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const {
      titulo, objetivo, justificativa, canalUtilizado,
      entregasVerificaveis, dataInicio, dataTermino, orientacoes,
      politicaId, programaId, tipoAbrangencia, municipioId,
    } = parsed.data as any;

    // Atualiza abrangência
    await prisma.abrangencia.update({
      where: { id: demanda.abrangenciaId },
      data: { tipo: tipoAbrangencia, municipioId: municipioId ?? null },
    });

    const atualizada = await prisma.demanda.update({
      where: { id },
      data: {
        titulo: titulo.trim(),
        objetivo,
        justificativa,
        canalUtilizado,
        entregasVerificaveis,
        dataInicio: new Date(dataInicio),
        dataTermino: new Date(dataTermino),
        orientacoes: orientacoes ?? null,
        politicaId,
        programaId,
      },
      include: includeCompleto,
    });

    await prisma.demandaHistorico.create({
      data: {
        demandaId: id,
        userId:    parseInt(user.id),
        acao:      "EDIÇÃO",
        descricao: "Dados da demanda atualizados.",
      },
    });

    return NextResponse.json({ success: true, data: atualizada });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[PUT /api/demandas/:id]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}

// ── DELETE /api/demandas/[id] ─────────────────────────────────────────────────
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const id = parseInt(params.id);

    const demanda = await prisma.demanda.findUnique({ where: { id } });
    if (!demanda)
      return NextResponse.json({ success: false, error: "Demanda não encontrada." }, { status: 404 });

    // Apenas ADMIN ou o criador (se EM_ANALISE) podem excluir
    const statusAtual = await prisma.status.findUnique({ where: { id: demanda.statusId } });
    const ehCriadorEmAnalise =
      demanda.userId === parseInt(user.id) && statusAtual?.tipo === "EM_ANALISE";

    if (user.role !== "ADMIN" && !ehCriadorEmAnalise)
      return NextResponse.json({ success: false, error: "Sem permissão para excluir." }, { status: 403 });

    // Exclui histórico e abrangência em cascata
    await prisma.demandaHistorico.deleteMany({ where: { demandaId: id } });
    await prisma.demanda.delete({ where: { id } });
    await prisma.abrangencia.delete({ where: { id: demanda.abrangenciaId } });

    return NextResponse.json({ success: true, message: "Demanda excluída com sucesso." });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
