import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { resetPasswordSchema } from "@/lib/validations/schemas";
import { tokenExpirado } from "@/lib/utils/token";

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:  "Dados inválidos.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const { token, password } = parsed.data;

    // Busca usuário pelo token
    const user = await prisma.user.findFirst({
      where: { resetToken: token },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Token inválido ou já utilizado." },
        { status: 400 }
      );
    }

    // Verifica expiração
    if (tokenExpirado(user.resetTokenExpiry)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Token expirado. Solicite uma nova redefinição de senha.",
        },
        { status: 400 }
      );
    }

    // Atualiza senha e limpa o token
    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken:       null,
        resetTokenExpiry: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Senha redefinida com sucesso! Faça login para continuar.",
    });
  } catch (err) {
    console.error("[POST /api/auth/reset-password]", err);
    return NextResponse.json(
      { success: false, error: "Erro interno. Tente novamente." },
      { status: 500 }
    );
  }
}
