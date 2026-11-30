import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

/**
 * GET /api/public/selects
 * Rota pública — sem autenticação.
 * Retorna apenas os dados necessários para o formulário de registro:
 * áreas e níveis (sem dados sensíveis).
 */
export async function GET() {
  try {
    const [areas, niveis] = await Promise.all([
      prisma.area.findMany({
        select: { id: true, descricao: true },
        orderBy: { descricao: "asc" },
      }),
      prisma.nivel.findMany({
        select: { id: true, descricao: true, valor: true },
        orderBy: { valor: "asc" },
      }),
    ]);

    // Normaliza para { id, nome } para compatibilidade com o componente
    const areasNormalizadas  = areas.map((a) => ({ id: a.id, nome: a.descricao }));
    const niveisNormalizados = niveis.map((n) => ({ id: n.id, nome: n.descricao }));

    return NextResponse.json({
      success: true,
      data: {
        areas:  areasNormalizadas,
        niveis: niveisNormalizados,
      },
    });
  } catch (err) {
    console.error("[GET /api/public/selects]", err);
    return NextResponse.json(
      { success: false, error: "Erro interno." },
      { status: 500 }
    );
  }
}
