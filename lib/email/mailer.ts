import nodemailer from "nodemailer";


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendMail({ to, subject, html }: SendMailOptions) {
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
  return info;
}

// ── Templates ────────────────────────────────────────────────────────────────

export function templateResetSenha(nome: string, link: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e3a5f;">Redefinição de Senha</h2>
      <p>Olá, <strong>${nome}</strong>!</p>
      <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
      <p>Clique no botão abaixo para criar uma nova senha. Este link é válido por <strong>1 hora</strong>.</p>
      <a href="${link}" style="
        display: inline-block;
        background-color: #1e3a5f;
        color: white;
        padding: 12px 24px;
        text-decoration: none;
        border-radius: 6px;
        margin: 16px 0;
      ">Redefinir Senha</a>
      <p style="color: #666; font-size: 12px;">
        Se você não solicitou a redefinição, ignore este e-mail.<br/>
        O link expira em 1 hora.
      </p>
    </div>
  `;
}

export function templateNovaDemanda(
  nomeResponsavel: string,
  titulo: string,
  id: number,
  appUrl: string
) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e3a5f;">Nova Demanda Atribuída</h2>
      <p>Olá, <strong>${nomeResponsavel}</strong>!</p>
      <p>Uma nova demanda foi atribuída a você:</p>
      <div style="background: #f5f5f5; padding: 16px; border-radius: 6px; margin: 16px 0;">
        <strong>#${id} — ${titulo}</strong>
      </div>
      <a href="${appUrl}/demandas/${id}" style="
        display: inline-block;
        background-color: #1e3a5f;
        color: white;
        padding: 12px 24px;
        text-decoration: none;
        border-radius: 6px;
      ">Ver Demanda</a>
    </div>
  `;
}

export function templateBoasVindas(nome: string, appUrl: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
      <div style="background: #1e3a5f; padding: 32px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 16px;">SECRETARIA DE ESTADO DE EDUCAÇÃO DE MATO GROSSO</h1>
        <h1 style="color: white; margin: 0; font-size: 14px;">SECRETARIA ADJ. DE REGIME DE COLABORAÇÃO</h1>
        <h1 style="color: white; margin: 0; font-size: 12px;">Sistema de Gestão de Demandas e Processos</h1>
      </div>
      <div style="background: #f9fafb; padding: 32px; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb;">
        <h2 style="color: #1e3a5f; margin-top: 0;">Bem-vindo(a), ${nome}!</h2>
        <p>Sua conta foi criada com sucesso no <strong>Sistema de Gestão de Demandas e Processos (SGD)</strong>.</p>
        <p>Você já pode acessar o sistema e registrar suas demandas institucionais.</p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${appUrl}/login" style="
            display: inline-block;
            background-color: #1e3a5f;
            color: white;
            padding: 14px 32px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            font-size: 15px;
          ">Acessar o Sistema</a>
        </div>
        <p style="color: #6b7280; font-size: 13px; border-top: 1px solid #e5e7eb; padding-top: 16px; margin-bottom: 0;">
          Se você não criou esta conta, entre em contato com o administrador do sistema.
        </p>
      </div>
    </div>
  `;
}

export function templateMudancaStatus(
  nomeUsuario: string,
  titulo: string,
  statusAnterior: string,
  novoStatus: string,
  id: number,
  appUrl: string
) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e3a5f;">Atualização de Status</h2>
      <p>Olá, <strong>${nomeUsuario}</strong>!</p>
      <p>O status da demanda <strong>#${id} — ${titulo}</strong> foi atualizado:</p>
      <div style="background: #f5f5f5; padding: 16px; border-radius: 6px; margin: 16px 0;">
        <span style="color: #666;">${statusAnterior}</span>
        <span style="margin: 0 8px;">→</span>
        <strong style="color: #1e3a5f;">${novoStatus}</strong>
      </div>
      <a href="${appUrl}/demandas/${id}" style="
        display: inline-block;
        background-color: #1e3a5f;
        color: white;
        padding: 12px 24px;
        text-decoration: none;
        border-radius: 6px;
      ">Ver Demanda</a>
    </div>
  `;
}
