"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/schemas";

export function ForgotPasswordForm() {
  const [enviado, setEnviado]           = useState(false);
  const [serverError, setServerError]   = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(data: ForgotPasswordInput) {
    setServerError("");
    try {
      const res = await fetch("/api/conta/recuperar-senha", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });

      // Tenta parsear JSON independente do status HTTP
      let json: any = {};
      try { json = await res.json(); } catch { /* resposta não é JSON */ }

      if (!res.ok || !json.success) {
        setServerError(json.error ?? `Erro ${res.status}. Tente novamente.`);
        return;
      }

      setEnviado(true);
    } catch (err) {
      // Apenas chega aqui se a própria requisição falhar (offline, CORS, etc.)
      console.error("[forgot-password form]", err);
      setServerError("Não foi possível conectar ao servidor. Verifique sua conexão.");
    }
  }

  // ── Tela de confirmação ───────────────────────────────────────────────────
  if (enviado) {
    return (
      <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
        <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4
          flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">E-mail enviado!</h2>
        <p className="text-gray-500 text-sm mb-1">
          Se o endereço <strong>{getValues("email")}</strong> estiver cadastrado,
          você receberá as instruções para redefinir sua senha.
        </p>
        <p className="text-gray-400 text-xs mb-6">
          Verifique também a caixa de spam. O link expira em <strong>1 hora</strong>.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm text-blue-900
            hover:underline font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o login
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-2xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-blue-100 p-2 rounded-lg">
          <Mail className="h-5 w-5 text-blue-900" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Recuperar Senha</h2>
          <p className="text-xs text-gray-500">
            Informe seu e-mail para receber o link de redefinição
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700
            px-4 py-3 rounded-lg text-sm">
            {serverError}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            E-mail cadastrado <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            placeholder="seuemail@exemplo.com"
            autoComplete="email"
            className={[
              "w-full px-3 py-2 border rounded-lg text-sm",
              "focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent",
              "placeholder:text-gray-400",
              errors.email ? "border-red-400 bg-red-50" : "border-gray-300",
            ].join(" ")}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-medium
            py-2.5 px-4 rounded-lg text-sm transition-colors
            disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSubmitting
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Enviando...</>
            : <><Mail className="h-4 w-4" /> Enviar link de recuperação</>}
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
