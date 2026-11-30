"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Loader2, Eye, EyeOff, KeyRound,
  CheckCircle, XCircle, ArrowLeft,
} from "lucide-react";
import { resetPasswordSchema } from "@/lib/validations/schemas";
import { PasswordStrength } from "@/components/ui/password-strength";
import { z } from "zod";

type ResetInput = z.infer<typeof resetPasswordSchema>;

type EstadoToken = "verificando" | "valido" | "invalido";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token        = searchParams.get("token") ?? "";

  const [estadoToken, setEstadoToken] = useState<EstadoToken>("verificando");
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [showPass, setShowPass]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");
  const [sucesso, setSucesso]         = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetInput>({
    resolver:      zodResolver(resetPasswordSchema),
    defaultValues: { token },
  });

  const senhaAtual = watch("password") ?? "";

  // Valida o token ao montar o componente
  useEffect(() => {
    if (!token) { setEstadoToken("invalido"); return; }

    fetch(`/api/conta/verificar-token?token=${token}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setNomeUsuario(json.data.nome);
          setEstadoToken("valido");
        } else {
          setEstadoToken("invalido");
        }
      })
      .catch(() => setEstadoToken("invalido"));
  }, [token]);

  async function onSubmit(data: ResetInput) {
    setServerError("");
    try {
      const res = await fetch("/api/conta/redefinir-senha", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });

      let json: any = {};
      try { json = await res.json(); } catch { /* não é JSON */ }

      if (!res.ok || !json.success) {
        setServerError(json.error ?? `Erro ${res.status}. Tente novamente.`);
        return;
      }

      setSucesso(true);
    } catch (err) {
      console.error("[reset-password form]", err);
      setServerError("Não foi possível conectar ao servidor. Verifique sua conexão.");
    }
  }

  // ── Estado: verificando token ─────────────────────────────────────────────
  if (estadoToken === "verificando") {
    return (
      <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-900 mx-auto mb-4" />
        <p className="text-gray-500 text-sm">Verificando seu link...</p>
      </div>
    );
  }

  // ── Estado: token inválido / expirado ─────────────────────────────────────
  if (estadoToken === "invalido") {
    return (
      <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
        <div className="bg-red-100 rounded-full p-4 w-16 h-16 mx-auto mb-4
          flex items-center justify-center">
          <XCircle className="h-8 w-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Link inválido</h2>
        <p className="text-gray-500 text-sm mb-6">
          Este link de redefinição é inválido ou já expirou.
          Solicite um novo link para continuar.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 bg-blue-900 hover:bg-blue-800
            text-white font-medium px-6 py-2.5 rounded-lg text-sm transition-colors"
        >
          Solicitar novo link
        </Link>
      </div>
    );
  }

  // ── Estado: sucesso ───────────────────────────────────────────────────────
  if (sucesso) {
    return (
      <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
        <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4
          flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Senha redefinida!</h2>
        <p className="text-gray-500 text-sm mb-6">
          Sua senha foi atualizada com sucesso. Faça login para continuar.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 bg-blue-900 hover:bg-blue-800
            text-white font-medium px-6 py-2.5 rounded-lg text-sm transition-colors"
        >
          Ir para o login
        </Link>
      </div>
    );
  }

  // ── Formulário de nova senha ──────────────────────────────────────────────
  return (
    <div className="bg-white rounded-xl shadow-2xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-blue-100 p-2 rounded-lg">
          <KeyRound className="h-5 w-5 text-blue-900" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Nova Senha</h2>
          {nomeUsuario && (
            <p className="text-xs text-gray-500">Olá, {nomeUsuario}!</p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Token oculto */}
        <input type="hidden" {...register("token")} />

        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700
            px-4 py-3 rounded-lg text-sm">
            {serverError}
          </div>
        )}

        {/* Nova senha */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Nova senha <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Mínimo 8 caracteres"
              className={inputCls(!!errors.password) + " pr-10"}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2
                text-gray-400 hover:text-gray-600"
              tabIndex={-1}
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
          <PasswordStrength password={senhaAtual} />
        </div>

        {/* Confirmar nova senha */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Confirmar nova senha <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Repita a nova senha"
              className={inputCls(!!errors.confirmPassword) + " pr-10"}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2
                text-gray-400 hover:text-gray-600"
              tabIndex={-1}
            >
              {showConfirm
                ? <EyeOff className="h-4 w-4" />
                : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-medium
            py-2.5 px-4 rounded-lg text-sm transition-colors
            disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
        >
          {isSubmitting
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Salvando...</>
            : <><KeyRound className="h-4 w-4" /> Redefinir senha</>}
        </button>
      </form>

      <div className="mt-4 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500
            hover:text-gray-700 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o login
        </Link>
      </div>
    </div>
  );
}

function inputCls(hasError: boolean) {
  return [
    "w-full px-3 py-2 border rounded-lg text-sm bg-white",
    "focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent",
    "placeholder:text-gray-400",
    hasError ? "border-red-400 bg-red-50" : "border-gray-300",
  ].join(" ");
}
