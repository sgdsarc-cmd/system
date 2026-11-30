import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * GET /api/selects
 * Retorna todos os dados para popular <select> dos formulários.
 *
 * Dados PÚBLICOS (sem autenticação): areas, niveis
 *   → necessários para o formulário de registro (/register)
 *
 * Dados PRIVADOS (requer sessão): politicas, programas, dres,
 *   municipios, status, usuarios
 *   → necessários para o formulário de demanda
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    // Áreas e Níveis são públicos (usados no registro)
    const [areas, niveis] = await Promise.all([
      prisma.area.findMany({ orderBy: { descricao: "asc" } }),
      prisma.nivel.findMany({ orderBy: { valor: "asc" } }),
    ]);

    // Dados privados só retornam para usuários autenticados
    if (!user) {
      return NextResponse.json({
        success: true,
        data: { areas, niveis },
      });
    }

    const [politicas, programas, dres, municipios, status, usuarios] =
      await Promise.all([
        prisma.politica.findMany({ orderBy: { nome: "asc" } }),
        prisma.programa.findMany({ orderBy: { nome: "asc" } }),
        prisma.dRE.findMany({
          orderBy: { nome: "asc" },
          include: { municipios: { orderBy: { nome: "asc" } } },
        }),
        prisma.municipio.findMany({ orderBy: { nome: "asc" } }),
        prisma.status.findMany({ orderBy: { id: "asc" } }),
        prisma.user.findMany({
          where:   { ativo: true },
          select:  { id: true, nome: true, email: true, role: true },
          orderBy: { nome: "asc" },
        }),
      ]);

    return NextResponse.json({
      success: true,
      data: { areas, niveis, politicas, programas, dres, municipios, status, usuarios },
    });
  } catch (err) {
    console.error("[GET /api/selects]", err);
    return NextResponse.json(
      { success: false, error: "Erro interno." },
      { status: 500 }
    );
  }
}
