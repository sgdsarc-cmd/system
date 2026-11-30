import { NextRequest, NextResponse } from "next/server";
import { requireAuth, isGestorOrAbove } from "@/lib/auth/session";
import { getDemandасCompletas, type FiltroRelatorio } from "@/lib/services/relatorio.service";
import { STATUS_LABELS, ABRANGENCIA_LABELS, formatarData } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const user         = await requireAuth();
    const { searchParams } = req.nextUrl;

    const filtro: FiltroRelatorio = {
      dataInicio:  searchParams.get("dataInicio")  ?? undefined,
      dataTermino: searchParams.get("dataTermino") ?? undefined,
      areaId:      searchParams.get("areaId")      ? parseInt(searchParams.get("areaId")!)     : undefined,
      politicaId:  searchParams.get("politicaId")  ? parseInt(searchParams.get("politicaId")!) : undefined,
      userId:      user.role === "USUARIO" ? parseInt(user.id) : undefined,
    };

    const demandas = await getDemandасCompletas(filtro);

    // ── Gera CSV ──────────────────────────────────────────────────────────────
    const cabecalho = [
      "ID", "Título", "Status", "Criador", "E-mail", "Área",
      "Política", "Programa", "Abrangência", "Município",
      "Canal Utilizado", "Data Início", "Data Término",
      "Data Cadastro",
    ].join(";");

    const linhas = demandas.map((d) => [
      d.id,
      `"${d.titulo.replace(/"/g, '""')}"`,
      STATUS_LABELS[d.status.tipo],
      `"${d.user.nome}"`,
      d.user.email,
      `"${d.user.area.descricao}"`,
      `"${d.politica.nome.replace(/"/g, '""')}"`,
      `"${d.programa.nome.replace(/"/g, '""')}"`,
      ABRANGENCIA_LABELS[d.abrangencia.tipo],
      d.abrangencia.municipio?.nome ?? "—",
      `"${d.canalUtilizado}"`,
      formatarData(d.dataInicio),
      formatarData(d.dataTermino),
      formatarData(d.createdAt),
    ].join(";"));

    // BOM UTF-8 para abrir corretamente no Excel
    const bom = "\uFEFF";
    const csv = bom + [cabecalho, ...linhas].join("\n");

    const dataHoje = new Date().toISOString().split("T")[0];
    const filename = `demandas_${dataHoje}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type":        "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[GET /api/relatorios/exportar]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
