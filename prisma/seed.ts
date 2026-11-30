import { PrismaClient, TipoStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // ── Status ────────────────────────────────────────────────────────────────
  const statusList: TipoStatus[] = [
    "EM_ANALISE",
    "APROVADO",
    "REPROVADO",
    "FINALIZADO",
    "EM_VALIDACAO",
    "EM_EXECUCAO",
  ];

  for (const tipo of statusList) {
    await prisma.status.upsert({
      where: { tipo },
      update: {},
      create: { tipo },
    });
  }
  console.log("✅ Status criados");

  // ── Áreas ─────────────────────────────────────────────────────────────────
  const areas = [
    "EDUCAÇÃO BÁSICA",
    "EDUCAÇÃO ESPECIAL",
    "GESTÃO PEDAGÓGICA",
    "TECNOLOGIA EDUCACIONAL",
    "ADMINISTRAÇÃO",
  ];

  for (const descricao of areas) {
    await prisma.area.upsert({
      where: { id: areas.indexOf(descricao) + 1 },
      update: {},
      create: { descricao },
    });
  }
  console.log("✅ Áreas criadas");

  // ── Níveis ────────────────────────────────────────────────────────────────
  const niveis = [
    { descricao: "ESTADUAL", valor: 1 },
    { descricao: "REGIONAL", valor: 2 },
    { descricao: "MUNICIPAL", valor: 3 },
  ];

  for (const nivel of niveis) {
    await prisma.nivel.upsert({
      where: { id: niveis.indexOf(nivel) + 1 },
      update: {},
      create: nivel,
    });
  }
  console.log("✅ Níveis criados");

  // ── DREs ──────────────────────────────────────────────────────────────────
  const dres = [
    "DRE CENTRO-NORTE",
    "DRE SUL",
    "DRE LESTE",
    "DRE OESTE",
    "DRE NORTE",
  ];

  for (const nome of dres) {
    await prisma.dRE.upsert({
      where: { id: dres.indexOf(nome) + 1 },
      update: {},
      create: { nome },
    });
  }
  console.log("✅ DREs criadas");

  // ── Municípios ────────────────────────────────────────────────────────────
  const municipios = [
    { nome: "CUIABÁ", dreId: 1 },
    { nome: "VÁRZEA GRANDE", dreId: 1 },
    { nome: "RONDONÓPOLIS", dreId: 2 },
    { nome: "SINOP", dreId: 4 },
    { nome: "TANGARÁ DA SERRA", dreId: 4 },
  ];

  for (const municipio of municipios) {
    await prisma.municipio.upsert({
      where: { id: municipios.indexOf(municipio) + 1 },
      update: {},
      create: municipio,
    });
  }
  console.log("✅ Municípios criados");

  // ── Políticas ─────────────────────────────────────────────────────────────
  const politicas = [
    "Política Nacional de Educação Básica",
    "Política de Inclusão Escolar",
    "Programa Nacional de Alfabetização",
    "Política de Formação de Professores",
  ];

  for (const nome of politicas) {
    await prisma.politica.upsert({
      where: { id: politicas.indexOf(nome) + 1 },
      update: {},
      create: { nome },
    });
  }
  console.log("✅ Políticas criadas");

  // ── Programas ─────────────────────────────────────────────────────────────
  const programas = [
    "PNLD - Programa Nacional do Livro Didático",
    "PNAE - Programa Nacional de Alimentação Escolar",
    "PDDE - Programa Dinheiro Direto na Escola",
    "ProBNCC - Programa de Apoio à BNCC",
  ];

  for (const nome of programas) {
    await prisma.programa.upsert({
      where: { id: programas.indexOf(nome) + 1 },
      update: {},
      create: { nome },
    });
  }
  console.log("✅ Programas criados");

  // ── Admin padrão ──────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash("Admin@123", 12);

  await prisma.user.upsert({
    where: { email: "admin@seduc.mt.gov.br" },
    update: {},
    create: {
      nome: "Administrador do Sistema",
      cpf: "000.000.000-00",
      email: "admin@seduc.mt.gov.br",
      contato: "(65) 99999-0000",
      role: "ADMIN",
      passwordHash,
      areaId: 5,
      nivelId: 1,
    },
  });
  console.log("✅ Usuário admin criado  →  email: admin@seduc.mt.gov.br | senha: Admin@123");

  console.log("\n🎉 Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
