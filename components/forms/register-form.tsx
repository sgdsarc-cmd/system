"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, UserPlus, CheckCircle } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations/schemas";
import { formatarCPF } from "@/lib/utils/cpf";
import { PasswordStrength } from "@/components/ui/password-strength";

interface SelectOption { id: number; nome: string; }

export function RegisterForm() {
  const router = useRouter();
  const [showPass,       setShowPass]       = useState(false);
  const [showConfirm,    setShowConfirm]    = useState(false);
  const [serverError,    setServerError]    = useState("");
  const [sucesso,        setSucesso]        = useState(false);
  const [areas,          setAreas]          = useState<SelectOption[]>([]);
  const [niveis,         setNiveis]         = useState<SelectOption[]>([]);
  const [loadingSelects, setLoadingSelects] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const senhaAtual = watch("password") ?? "";

  // ── Carrega Areas e Niveis da rota publica ────────────────────────────────
  useEffect(() => {
    fetch("/api/public/selects")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setAreas(json.data.areas   ?? []);
          setNiveis(json.data.niveis ?? []);
        }
      })
      .catch(console.error)
      .finally(() => setLoadingSelects(false));
  }, []);

  // ── Handler de uppercase para campos string ───────────────────────────────
  function handleUpperCase(
    field: keyof RegisterInput,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = e.target;
    const start = input.selectionStart ?? 0;
    const end   = input.selectionEnd   ?? 0;
    const upper = input.value.toUpperCase();
    setValue(field, upper as any, { shouldValidate: true });
    requestAnimationFrame(() => {
      input.setSelectionRange(start, end);
    });
  }

  // ── Mascara de CPF ────────────────────────────────────────────────────────
  function handleCPF(e: React.ChangeEvent<HTMLInputElement>) {
    setValue("cpf", formatarCPF(e.target.value), { shouldValidate: true });
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function onSubmit(data: RegisterInput) {
    setServerError("");
    try {
      const res = await fetch("/api/conta/registrar", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });

      let json: any = {};
      try { json = await res.json(); } catch { /* nao e JSON */ }

      if (!res.ok || !json.success) {
        setServerError(json.error ?? `Erro ${res.status}. Tente novamente.`);
        return;
      }

      setSucesso(true);
      setTimeout(() => router.push("/login"), 3000);
    } catch (err) {
      console.error("[register form]", err);
      setServerError("Nao foi possivel conectar ao servidor. Verifique sua conexao.");
    }
  }

  // ── Tela de sucesso ───────────────────────────────────────────────────────
  if (sucesso) {
    return (
      <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
        <CheckCircle className="h-14 w-14 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Conta criada com sucesso!
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          Voce recebera um e-mail de confirmacao. Redirecionando para o login...
        </p>
        <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  // ── Formulario ────────────────────────────────────────────────────────────
  return (
    <div className="bg-white rounded-xl shadow-2xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-blue-100 p-2 rounded-lg">
          <UserPlus className="h-5 w-5 text-blue-900" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Solicitar Acesso</h2>
          <p className="text-xs text-gray-500">Preencha os dados para criar sua conta</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {serverError}
          </div>
        )}

        {/* Nome — STRING → UPPERCASE */}
        <Field label="Nome completo" required error={errors.nome?.message}>
          <input
            type="text"
            placeholder="SEU NOME COMPLETO"
            autoComplete="name"
            className={inputCls(!!errors.nome) + " uppercase placeholder:normal-case"}
            {...register("nome")}
            onChange={(e) => handleUpperCase("nome", e)}
          />
        </Field>

        {/* CPF — mascara numerica, sem uppercase */}
        <Field label="CPF" required error={errors.cpf?.message}>
          <input
            type="text"
            placeholder="000.000.000-00"
            maxLength={14}
            autoComplete="off"
            inputMode="numeric"
            className={inputCls(!!errors.cpf)}
            {...register("cpf")}
            onChange={handleCPF}
          />
        </Field>

        {/* E-mail — lowercase (padrao de e-mail) */}
        <Field label="E-mail institucional" required error={errors.email?.message}>
          <input
            type="email"
            placeholder="seuemail@exemplo.com"
            autoComplete="email"
            className={inputCls(!!errors.email) + " lowercase"}
            {...register("email")}
          />
        </Field>

        {/* Contato — telefone, sem uppercase */}
        <Field label="Telefone / WhatsApp" error={errors.contato?.message}>
          <input
            type="text"
            placeholder="(65) 99999-0000"
            maxLength={15}
            autoComplete="tel"
            inputMode="tel"
            className={inputCls(!!errors.contato)}
            {...register("contato")}
          />
        </Field>

        {/* Area e Nivel — selects */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Area" required error={errors.areaId?.message}>
            <select
              className={inputCls(!!errors.areaId)}
              disabled={loadingSelects}
              {...register("areaId")}
            >
              <option value="">Selecione...</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.nome}</option>
              ))}
            </select>
          </Field>

          <Field label="Nivel" required error={errors.nivelId?.message}>
            <select
              className={inputCls(!!errors.nivelId)}
              disabled={loadingSelects}
              {...register("nivelId")}
            >
              <option value="">Selecione...</option>
              {niveis.map((n) => (
                <option key={n.id} value={n.id}>{n.nome}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* Senha — password, sem uppercase */}
        <Field label="Senha" required error={errors.password?.message}>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Minimo 8 caracteres"
              autoComplete="new-password"
              className={inputCls(!!errors.password) + " pr-10"}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              tabIndex={-1}
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrength password={senhaAtual} />
        </Field>

        {/* Confirmar senha — password, sem uppercase */}
        <Field label="Confirmar senha" required error={errors.confirmPassword?.message}>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Repita a senha"
              autoComplete="new-password"
              className={inputCls(!!errors.confirmPassword) + " pr-10"}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
        >
          {isSubmitting
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Criando conta...</>
            : <><UserPlus className="h-4 w-4" /> Criar conta</>}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        Ja tem conta?{" "}
        <Link href="/login" className="text-blue-900 font-medium hover:underline">
          Fazer login
        </Link>
      </p>
    </div>
  );
}

// ── Sub-componentes ───────────────────────────────────────────────────────────

function Field({
  label, required, error, children,
}: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return [
    "w-full px-3 py-2 border rounded-lg text-sm bg-white",
    "focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent",
    "disabled:opacity-50 placeholder:text-gray-400",
    hasError ? "border-red-400 bg-red-50" : "border-gray-300",
  ].join(" ");
}
