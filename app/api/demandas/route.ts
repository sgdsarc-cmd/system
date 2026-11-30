import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import { demandaSchema } from "@/lib/validations/schemas";
import { calcularPaginacao } from "@/lib/utils";
import { Prisma } from "@prisma/client";

// ── GET /api/demandas ─────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = req.nextUrl;

    const pagina       = parseInt(searchParams.get("pagina") ?? "1");
    const busca        = searchParams.get("busca") ?? "";
    const statusId     = searchParams.get("statusId");
    const politicaId   = searchParams.get("politicaId");
    const dataInicio   = searchParams.get("dataInicio");
    const dataTermino  = searchParams.get("dataTermino");

    const { skip, take } = calcularPaginacao(pagina, 10);

    // Usuário comum só vê suas próprias demandas
    const whereBase: Prisma.DemandaWhereInput =
      user.role === "USUARIO" ? { userId: parseInt(user.id) } : {};

    const where: Prisma.DemandaWhereInput = {
      ...whereBase,
      ...(busca && {
        OR: [
          { titulo: { contains: busca, mode: "insensitive" } },
          { objetivo: { contains: busca, mode: "insensitive" } },
        ],
      }),
      ...(statusId && { statusId: parseInt(statusId) }),
      ...(politicaId && { politicaId: parseInt(politicaId) }),
      ...(dataInicio && { dataInicio: { gte: new Date(dataInicio) } }),
      ...(dataTermino && { dataTermino: { lte: new Date(dataTermino) } }),
    };

    const [items, total] = await Promise.all([
      prisma.demanda.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          user:        { select: { id: true, nome: true, email: true } },
          responsavel: { select: { id: true, nome: true, email: true } },
          status:      { select: { id: true, tipo: true } },
          politica:    { select: { id: true, nome: true } },
          programa:    { select: { id: true, nome: true } },
          abrangencia: {
            include: { municipio: { select: { id: true, nome: true } } },
          },
        },
      }),
      prisma.demanda.count({ where }),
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
    console.error("[GET /api/demandas]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}

// ── POST /api/demandas ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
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
      entregasVerificaveis, dataInicio, dataTermino,
      orientacoes, politicaId, programaId,
      tipoAbrangencia, municipioId,
    } = parsed.data as any;

    // Busca o status inicial "EM_ANALISE"
    const statusInicial = await prisma.status.findUnique({
      where: { tipo: "EM_ANALISE" },
    });
    if (!statusInicial) {
      return NextResponse.json(
        { success: false, error: "Status inicial não encontrado. Execute o seed." },
        { status: 500 }
      );
    }

    // Cria Abrangência
    const abrangencia = await prisma.abrangencia.create({
      data: {
        tipo: tipoAbrangencia,
        municipioId: municipioId ?? null,
      },
    });

    // Cria Demanda
    const demanda = await prisma.demanda.create({
      data: {
        titulo: titulo.trim(),
        objetivo,
        justificativa,
        canalUtilizado,
        entregasVerificaveis,
        dataInicio: new Date(dataInicio),
        dataTermino: new Date(dataTermino),
        orientacoes: orientacoes ?? null,
        userId: parseInt(user.id),
        politicaId,
        programaId,
        abrangenciaId: abrangencia.id,
        statusId: statusInicial.id,
      },
      include: {
        status:      true,
        politica:    true,
        programa:    true,
        abrangencia: { include: { municipio: true } },
        user:        { select: { id: true, nome: true } },
      },
    });

    // Registra histórico
    await prisma.demandaHistorico.create({
      data: {
        demandaId:  demanda.id,
        userId:     parseInt(user.id),
        acao:       "CRIAÇÃO",
        descricao:  "Demanda criada.",
        statusPara: "EM_ANALISE",
      },
    });

    return NextResponse.json({ success: true, data: demanda }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[POST /api/demandas]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
