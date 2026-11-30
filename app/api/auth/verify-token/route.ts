import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { tokenExpirado } from "@/lib/utils/token";

// GET /api/auth/verify-token?token=xxxx
// Usado pela página de reset-password para validar o token antes de renderizar o form
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("token");

    if (!token || token.length < 10) {
      return NextResponse.json(
        { success: false, error: "Token não informado." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: { resetToken: token },
      select: { id: true, nome: true, resetTokenExpiry: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Token inválido ou já utilizado." },
        { status: 400 }
      );
    }

    if (tokenExpirado(user.resetTokenExpiry)) {
      return NextResponse.json(
        { success: false, error: "Token expirado. Solicite uma nova redefinição." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { nome: user.nome },
    });
  } catch (err) {
    console.error("[GET /api/auth/verify-token]", err);
    return NextResponse.json(
      { success: false, error: "Erro interno." },
      { status: 500 }
    );
  }
}
