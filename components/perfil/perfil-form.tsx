"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2, Save, CheckCircle } from "lucide-react";
import { z } from "zod";

const perfilSchema = z.object({
  nome:    z.string().min(3, "Nome deve ter no mínimo 3 caracteres.").max(150),
  contato: z
    .string()
    .regex(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/, "Formato inválido: (65) 99999-0000")
    .optional()
    .or(z.literal("")),
});

type PerfilInput = z.infer<typeof perfilSchema>;

interface PerfilFormProps {
  defaultValues: PerfilInput;
}

export function PerfilForm({ defaultValues }: PerfilFormProps) {
  const router = useRouter();
  const [sucesso, setSucesso]         = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PerfilInput>({
    resolver:      zodResolver(perfilSchema),
    defaultValues,
  });

  async function onSubmit(data: PerfilInput) {
    setServerError(""); setSucesso(false);
    try {
      const res  = await fetch("/api/perfil", {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) { setServerError(json.error ?? "Erro ao salvar."); return; }
      setSucesso(true);
      router.refresh();
      setTimeout(() => setSucesso(false), 3000);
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
          <CheckCircle className="h-4 w-4" /> Perfil atualizado com sucesso!
        </div>
      )}

      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700">
          Nome completo <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          className={inputCls(!!errors.nome)}
          {...register("nome")}
        />
        {errors.nome && <p className="text-xs text-red-600">{errors.nome.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700">Telefone / WhatsApp</label>
        <input
          type="text"
          placeholder="(65) 99999-0000"
          maxLength={15}
          className={inputCls(!!errors.contato)}
          {...register("contato")}
        />
        {errors.contato && <p className="text-xs text-red-600">{errors.contato.message}</p>}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white
            font-medium px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {isSubmitting
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Salvando...</>
            : <><Save className="h-4 w-4" /> Salvar alterações</>}
        </button>
      </div>
    </form>
  );
}

function inputCls(err: boolean) {
  return [
    "w-full px-3 py-2 border rounded-lg text-sm bg-white",
    "focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent",
    "placeholder:text-gray-400",
    err ? "border-red-400 bg-red-50" : "border-gray-300",
  ].join(" ");
}
