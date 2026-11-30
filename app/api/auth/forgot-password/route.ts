import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { forgotPasswordSchema } from "@/lib/validations/schemas";
import { gerarToken, expirarEm } from "@/lib/utils/token";
import { sendMail, templateResetSenha } from "@/lib/email/mailer";

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch (parseErr) {
      console.error("[forgot-password] Falha ao parsear body:", parseErr);
      return NextResponse.json(
        { success: false, error: "Corpo da requisição inválido." },
        { status: 400 }
      );
    }

    console.log("[forgot-password] body recebido:", JSON.stringify(body));

    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      console.error("[forgot-password] Validação falhou:", parsed.error.flatten());
      return NextResponse.json(
        { success: false, error: "E-mail inválido.", issues: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const { email } = parsed.data;

    // Busca o usuário — mesmo que não exista, retorna 200 para não
    // vazar informação sobre quais e-mails estão cadastrados
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (user && user.ativo) {
      const token  = gerarToken();
      const expiry = expirarEm(1); // expira em 1 hora

      await prisma.user.update({
        where: { id: user.id },
        data:  { resetToken: token, resetTokenExpiry: expiry },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      const link   = `${appUrl}/reset-password?token=${token}`;

      // Envio NÃO-BLOQUEANTE — falha de SMTP não impede a resposta 200
      sendMail({
        to:      user.email,
        subject: "[SGD] Redefinição de senha",
        html:    templateResetSenha(user.nome, link),
      }).catch((mailErr) => {
        console.error("[forgot-password] Falha ao enviar e-mail:", mailErr);
      });
    }

    // Sempre retorna 200 — nunca revela se o e-mail existe
    return NextResponse.json({
      success: true,
      message: "Se este e-mail estiver cadastrado, você receberá as instruções em breve.",
    });
  } catch (err) {
    console.error("[POST /api/auth/forgot-password]", err);
    return NextResponse.json(
      { success: false, error: "Erro interno. Tente novamente." },
      { status: 500 }
    );
  }
}
