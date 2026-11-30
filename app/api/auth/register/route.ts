import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { registerSchema } from "@/lib/validations/schemas";
import { limparCPF } from "@/lib/utils/cpf";
import { sendMail, templateBoasVindas } from "@/lib/email/mailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ── Validação Zod ─────────────────────────────────────────────────────────
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Dados inválidos.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const { nome, cpf, email, contato, areaId, nivelId, password } =
      parsed.data;

    const cpfLimpo = limparCPF(cpf);
    const cpfFormatado = cpf; // já vem no formato 000.000.000-00

    // ── Unicidade de CPF e e-mail ─────────────────────────────────────────────
    const [cpfExiste, emailExiste] = await Promise.all([
      prisma.user.findUnique({ where: { cpf: cpfFormatado } }),
      prisma.user.findUnique({ where: { email: email.toLowerCase() } }),
    ]);

    if (cpfExiste) {
      return NextResponse.json(
        { success: false, error: "CPF já cadastrado no sistema." },
        { status: 409 }
      );
    }

    if (emailExiste) {
      return NextResponse.json(
        { success: false, error: "E-mail já cadastrado no sistema." },
        { status: 409 }
      );
    }

    // ── Área e Nível existem ──────────────────────────────────────────────────
    const [area, nivel] = await Promise.all([
      prisma.area.findUnique({ where: { id: areaId } }),
      prisma.nivel.findUnique({ where: { id: nivelId } }),
    ]);

    if (!area) {
      return NextResponse.json(
        { success: false, error: "Área selecionada não existe." },
        { status: 422 }
      );
    }

    if (!nivel) {
      return NextResponse.json(
        { success: false, error: "Nível selecionado não existe." },
        { status: 422 }
      );
    }

    // ── Hash da senha (custo 12) ──────────────────────────────────────────────
    const passwordHash = await bcrypt.hash(password, 12);

    // ── Criação do usuário ────────────────────────────────────────────────────
    const novoUsuario = await prisma.user.create({
      data: {
        nome: nome.trim(),
        cpf: cpfFormatado,
        email: email.toLowerCase(),
        contato: contato?.trim() || null,
        areaId,
        nivelId,
        passwordHash,
        role: "USUARIO", // role padrão — admin pode promover depois
        ativo: true,
      },
      select: {
        id:    true,
        nome:  true,
        email: true,
        role:  true,
      },
    });

    // ── E-mail de boas-vindas (não bloqueia a resposta) ───────────────────────
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    sendMail({
      to:      novoUsuario.email,
      subject: "Bem-vindo ao Sistema de Gestão de Demandas",
      html:    templateBoasVindas(novoUsuario.nome, appUrl),
    }).catch(console.error);

    return NextResponse.json(
      {
        success: true,
        message: "Conta criada com sucesso! Faça login para continuar.",
        data:    novoUsuario,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/auth/register]", err);
    return NextResponse.json(
      { success: false, error: "Erro interno. Tente novamente." },
      { status: 500 }
    );
  }
}
