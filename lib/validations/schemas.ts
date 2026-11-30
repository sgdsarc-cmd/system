import { z } from "zod";
import { validarCPF } from "@/lib/utils/cpf";

// ── Auth ──────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido.").toLowerCase().trim(),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres."),
});

export const registerSchema = z
  .object({
    nome: z.string().min(3, "Nome deve ter no mínimo 3 caracteres.").max(150),
    cpf: z
      .string()
      .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "Use o formato 000.000.000-00")
      .refine((v) => validarCPF(v), "CPF inválido."),
    email: z.string().email("E-mail inválido.").toLowerCase().trim(),
    contato: z
      .string()
      .regex(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/, "Contato inválido.")
      .optional()
      .or(z.literal("")),
    areaId: z.coerce.number().int().positive("Selecione uma área."),
    nivelId: z.coerce.number().int().positive("Selecione um nível."),
    password: z
      .string()
      .min(8, "Senha deve ter no mínimo 8 caracteres.")
      .regex(/[A-Z]/, "Deve conter ao menos uma letra maiúscula.")
      .regex(/[0-9]/, "Deve conter ao menos um número.")
      .regex(/[^A-Za-z0-9]/, "Deve conter ao menos um caractere especial."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("E-mail inválido.").toLowerCase().trim(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z
      .string()
      .min(8, "Senha deve ter no mínimo 8 caracteres.")
      .regex(/[A-Z]/, "Deve conter ao menos uma letra maiúscula.")
      .regex(/[0-9]/, "Deve conter ao menos um número.")
      .regex(/[^A-Za-z0-9]/, "Deve conter ao menos um caractere especial."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

// ── Demanda ───────────────────────────────────────────────────────────────────

export const demandaSchema = z.object({
  titulo: z
    .string()
    .min(5, "Título deve ter no mínimo 5 caracteres.")
    .max(200, "Título deve ter no máximo 200 caracteres."),
  objetivo: z.string().min(10, "Objetivo deve ter no mínimo 10 caracteres."),
  justificativa: z
    .string()
    .min(10, "Justificativa deve ter no mínimo 10 caracteres."),
  politicaId: z.coerce.number().int().positive("Selecione uma política."),
  programaId: z.coerce.number().int().positive("Selecione um programa."),
  abrangenciaId: z.coerce.number().int().positive("Selecione a abrangência."),
  canalUtilizado: z
    .string()
    .min(2, "Informe o canal utilizado.")
    .max(100),
  entregasVerificaveis: z
    .string()
    .min(10, "Informe as entregas verificáveis."),
  dataInicio: z.coerce.date({ required_error: "Informe a data de início." }),
  dataTermino: z.coerce.date({ required_error: "Informe a data de término." }),
  orientacoes: z
    .string()
    .max(200, "Orientações devem ter no máximo 200 caracteres.")
    .optional()
    .or(z.literal("")),
});

export const updateStatusSchema = z.object({
  demandaId: z.number().int().positive(),
  statusId: z.number().int().positive(),
  observacao: z.string().optional(),
});

// ── Usuário (admin) ───────────────────────────────────────────────────────────

export const userUpdateSchema = z.object({
  nome: z.string().min(3).max(150).optional(),
  contato: z.string().optional(),
  areaId: z.coerce.number().int().positive().optional(),
  nivelId: z.coerce.number().int().positive().optional(),
  role: z.enum(["ADMIN", "GESTOR", "ANALISTA", "USUARIO"]).optional(),
  ativo: z.boolean().optional(),
});

// ── Abrangência ───────────────────────────────────────────────────────────────

export const abrangenciaSchema = z.object({
  tipo: z.enum([
    "TODOS_MUNICIPIOS",
    "UNICO_MUNICIPIO",
    "TODOS_MUNICIPIOS_DRE",
    "MUNICIPIOS_SELECIONADOS",
  ]),
  municipioId: z.coerce.number().int().positive().optional().nullable(),
});

// ── Types exportados ──────────────────────────────────────────────────────────

export type LoginInput          = z.infer<typeof loginSchema>;
export type RegisterInput       = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput  = z.infer<typeof resetPasswordSchema>;
export type DemandaInput        = z.infer<typeof demandaSchema>;
export type UserUpdateInput     = z.infer<typeof userUpdateSchema>;
export type AbrangenciaInput    = z.infer<typeof abrangenciaSchema>;
