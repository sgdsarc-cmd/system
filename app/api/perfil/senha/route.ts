import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import { z } from "zod";

const senhaSchema = z
  .object({
    senhaAtual: z.string().min(1, "Informe a senha atual."),
    novaSenha: z
      .string()
      .min(8, "A nova senha deve ter no mínimo 8 caracteres.")
      .regex(/[A-Z]/, "Deve conter ao menos uma letra maiúscula.")
      .regex(/[0-9]/, "Deve conter ao menos um número.")
      .regex(/[^A-Za-z0-9]/, "Deve conter ao menos um caractere especial."),
    confirmarSenha: z.string(),
  })
  .refine((d) => d.novaSenha === d.confirmarSenha, {
    message: "As senhas não coincidem.",
    path:    ["confirmarSenha"],
  })
  .refine((d) => d.senhaAtual !== d.novaSenha, {
    message: "A nova senha deve ser diferente da senha atual.",
    path:    ["novaSenha"],
  });

// PATCH /api/perfil/senha
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body    = await req.json();

    const parsed = senhaSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: "Dados inválidos.", issues: parsed.error.flatten() },
        { status: 422 }
      );

    const { senhaAtual, novaSenha } = parsed.data;

    const user = await prisma.user.findUnique({
      where:  { id: parseInt(session.id) },
      select: { id: true, passwordHash: true },
    });

    if (!user)
      return NextResponse.json(
        { success: false, error: "Usuário não encontrado." },
        { status: 404 }
      );

    // Verifica senha atual
    const senhaCorreta = await bcrypt.compare(senhaAtual, user.passwordHash);
    if (!senhaCorreta)
      return NextResponse.json(
        { success: false, error: "Senha atual incorreta." },
        { status: 400 }
      );

    // Grava nova senha
    const passwordHash = await bcrypt.hash(novaSenha, 12);
    await prisma.user.update({
      where: { id: user.id },
      data:  { passwordHash },
    });

    return NextResponse.json({
      success: true,
      message: "Senha alterada com sucesso.",
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED")
      return NextResponse.json({ success: false, error: "Não autenticado." }, { status: 401 });
    console.error("[PATCH /api/perfil/senha]", err);
    return NextResponse.json({ success: false, error: "Erro interno." }, { status: 500 });
  }
}
