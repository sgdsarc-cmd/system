import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import {
  getTotaisPorStatus,
  getDemandaPorMes,
  getDemandaPorArea,
  getDemandaPorPolitica,
  getKPIs,
  type FiltroRelatorio,
} from "@/lib/services/relatorio.service";

export async function GET(req: NextRequest) {
  try {
    const user         = await requireAuth();
    const { searchParams } = req.nextUrl;

    const filtro: FiltroRelatorio = {
      dataInicio:  searchParams.get("dataInicio")  ?? undefined,
      dataTermino: searchParams.get("dataTermino") ?? undefined,
      areaId:      searchParams.get("areaId")      ? parseInt(searchParams.get("areaId")!)      : undefined,
      politicaId:  searchParams.get("politicaId")  ? parseInt(searchParams.get("politicaId")!)  : undefined,
      // Usuário comum só vê seus próprios dados
      userId: user.role === "USUARIO" ? parseInt(user.id) : undefined,
    };

    const [kpis, porStatus, porMes, porArea, porPolitica] = await Promise.all([
      getKPIs(filtro),
      getTotaisPorStatus(filtro),
      getDemandaPorMes(filtro),
      getDemandaPorArea(filtro),
      getDemandaPorPolitica(filtro),
    ]);

    return NextResponse.json({
      success: true,
      data: { kpis, porStatus, porMes, porArea, porPolitica },
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[GET /api/relatorios]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
