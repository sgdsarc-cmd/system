"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, KeyRound, CheckCircle } from "lucide-react";
import { z } from "zod";
import { PasswordStrength } from "@/components/ui/password-strength";

const senhaSchema = z
  .object({
    senhaAtual:      z.string().min(1, "Informe a senha atual."),
    novaSenha: z
      .string()
      .min(8, "Mínimo 8 caracteres.")
      .regex(/[A-Z]/, "Deve ter letra maiúscula.")
      .regex(/[0-9]/, "Deve ter número.")
      .regex(/[^A-Za-z0-9]/, "Deve ter caractere especial."),
    confirmarSenha: z.string(),
  })
  .refine((d) => d.novaSenha === d.confirmarSenha, {
    message: "As senhas não coincidem.",
    path:    ["confirmarSenha"],
  })
  .refine((d) => d.senhaAtual !== d.novaSenha, {
    message: "A nova senha deve ser diferente da atual.",
    path:    ["novaSenha"],
  });

type SenhaInput = z.infer<typeof senhaSchema>;

export function AlterarSenhaForm() {
  const [showAtual,    setShowAtual]    = useState(false);
  const [showNova,     setShowNova]     = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [sucesso,      setSucesso]      = useState(false);
  const [serverError,  setServerError]  = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SenhaInput>({ resolver: zodResolver(senhaSchema) });

  const novaSenha = watch("novaSenha") ?? "";

  async function onSubmit(data: SenhaInput) {
    setServerError(""); setSucesso(false);
    try {
      const res  = await fetch("/api/perfil/senha", {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) { setServerError(json.error ?? "Erro ao alterar senha."); return; }
      setSucesso(true);
      reset();
      setTimeout(() => setSucesso(false), 4000);
    } catch {
      setServerError("Erro de conexão. Tente novamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {serverError}
        </div>
      )}
      {sucesso && (
        <div className="bg-green-50 border border-green-200 text-green-700
          px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="h-4 w-4" /> Senha alterada com sucesso!
        </div>
      )}

      {/* Senha atual */}
      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700">
          Senha atual <span className="text-red-500">*</span>
        </label>
        <PasswordField
          show={showAtual} onToggle={() => setShowAtual(!showAtual)}
          hasError={!!errors.senhaAtual}
          placeholder="Sua senha atual"
          {...register("senhaAtual")}
        />
        {errors.senhaAtual && <p className="text-xs text-red-600">{errors.senhaAtual.message}</p>}
      </div>

      {/* Nova senha */}
      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700">
          Nova senha <span className="text-red-500">*</span>
        </label>
        <PasswordField
          show={showNova} onToggle={() => setShowNova(!showNova)}
          hasError={!!errors.novaSenha}
          placeholder="Mínimo 8 caracteres"
          {...register("novaSenha")}
        />
        {errors.novaSenha && <p className="text-xs text-red-600">{errors.novaSenha.message}</p>}
        <PasswordStrength password={novaSenha} />
      </div>

      {/* Confirmar nova senha */}
      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700">
          Confirmar nova senha <span className="text-red-500">*</span>
        </label>
        <PasswordField
          show={showConfirm} onToggle={() => setShowConfirm(!showConfirm)}
          hasError={!!errors.confirmarSenha}
          placeholder="Repita a nova senha"
          {...register("confirmarSenha")}
        />
        {errors.confirmarSenha && (
          <p className="text-xs text-red-600">{errors.confirmarSenha.message}</p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white
            font-medium px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {isSubmitting
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Alterando...</>
            : <><KeyRound className="h-4 w-4" /> Alterar senha</>}
        </button>
      </div>
    </form>
  );
}

// ── Sub-componente ────────────────────────────────────────────────────────────
import React from "react";

const PasswordField = React.forwardRef<
  HTMLInputElement,
  {
    show: boolean; onToggle: () => void;
    hasError: boolean; placeholder: string;
    [key: string]: any;
  }
>(({ show, onToggle, hasError, placeholder, ...props }, ref) => (
  <div className="relative">
    <input
      type={show ? "text" : "password"}
      placeholder={placeholder}
      ref={ref}
      className={[
        "w-full px-3 py-2 pr-10 border rounded-lg text-sm bg-white",
        "focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent",
        "placeholder:text-gray-400",
        hasError ? "border-red-400 bg-red-50" : "border-gray-300",
      ].join(" ")}
      {...props}
    />
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
      tabIndex={-1}
    >
      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  </div>
));
PasswordField.displayName = "PasswordField";
