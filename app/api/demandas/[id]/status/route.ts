import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth, isAnalistaOrAbove } from "@/lib/auth/session";
import { z } from "zod";
import { sendMail, templateMudancaStatus } from "@/lib/email/mailer";
import { STATUS_LABELS } from "@/lib/utils";
import { TipoStatus } from "@prisma/client";

const bodySchema = z.object({
  statusId:    z.number().int().positive(),
  observacao:  z.string().max(500).optional(),
});

// Mapa de transições permitidas por role
const transicoesPermitidas: Record<string, TipoStatus[]> = {
  ADMIN:    ["EM_ANALISE","APROVADO","REPROVADO","FINALIZADO","EM_VALIDACAO","EM_EXECUCAO"],
  GESTOR:   ["EM_ANALISE","APROVADO","REPROVADO","FINALIZADO","EM_VALIDACAO","EM_EXECUCAO"],
  ANALISTA: ["EM_ANALISE","EM_EXECUCAO","EM_VALIDACAO","FINALIZADO"],
  USUARIO:  [],
};

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();

    if (!isAnalistaOrAbove(user.role))
      return NextResponse.json({ success: false, error: "Sem permissão para alterar status." }, { status: 403 });

    const id = parseInt(params.id);
    const body = await req.json();

    const parsed = bodySchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ success: false, error: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 422 });

    const { statusId, observacao } = parsed.data;

    const [demanda, novoStatus] = await Promise.all([
      prisma.demanda.findUnique({
        where: { id },
        include: {
          status: true,
          user:   { select: { nome: true, email: true } },
        },
      }),
      prisma.status.findUnique({ where: { id: statusId } }),
    ]);

    if (!demanda)
      return NextResponse.json({ success: false, error: "Demanda não encontrada." }, { status: 404 });

    if (!novoStatus)
      return NextResponse.json({ success: false, error: "Status inválido." }, { status: 422 });

    // Verifica transição permitida para o role
    const permitidos = transicoesPermitidas[user.role] ?? [];
    if (!permitidos.includes(novoStatus.tipo))
      return NextResponse.json({ success: false, error: `Role ${user.role} não pode transicionar para ${novoStatus.tipo}.` }, { status: 403 });

    const statusAnteriorLabel = STATUS_LABELS[demanda.status.tipo];
    const novoStatusLabel     = STATUS_LABELS[novoStatus.tipo];

    // Atualiza status
    const atualizada = await prisma.demanda.update({
      where: { id },
      data:  { statusId },
      include: {
        status:      true,
        user:        { select: { id: true, nome: true, email: true } },
        responsavel: { select: { id: true, nome: true, email: true } },
        politica:    true,
        programa:    true,
        abrangencia: { include: { municipio: true } },
        historico: {
          orderBy: { createdAt: "desc" },
          take: 5,
          include: { user: { select: { id: true, nome: true } } },
        },
      },
    });

    // Registra histórico
    await prisma.demandaHistorico.create({
      data: {
        demandaId:  id,
        userId:     parseInt(user.id),
        acao:       "MUDANÇA DE STATUS",
        descricao:  observacao ?? `Status alterado de ${statusAnteriorLabel} para ${novoStatusLabel}.`,
        statusDe:   statusAnteriorLabel,
        statusPara: novoStatusLabel,
      },
    });

    // Envia e-mail de notificação ao criador (async, não bloqueia resposta)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    sendMail({
      to:      demanda.user.email,
      subject: `[SGD] Status atualizado — Demanda #${id}`,
      html:    templateMudancaStatus(
        demanda.user.nome,
        demanda.titulo,
        statusAnteriorLabel,
        novoStatusLabel,
        id,
        appUrl
      ),
    }).catch(console.error);

    return NextResponse.json({ success: true, data: atualizada });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[PATCH /api/demandas/:id/status]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
