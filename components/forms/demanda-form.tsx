"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2, Save, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { demandaSchema } from "@/lib/validations/schemas";
import { ABRANGENCIA_LABELS } from "@/lib/utils";

// Estende o schema para incluir campos de abrangência
const formSchema = demandaSchema.extend({
  tipoAbrangencia: z.enum([
    "TODOS_MUNICIPIOS",
    "UNICO_MUNICIPIO",
    "TODOS_MUNICIPIOS_DRE",
    "MUNICIPIOS_SELECIONADOS",
  ]),
  municipioId: z.coerce.number().optional().nullable(),
});

type FormData = z.infer<typeof formSchema>;

interface SelectOption { id: number; nome: string; }
interface DRE extends SelectOption { municipios: SelectOption[]; }

interface SelectsData {
  politicas:  SelectOption[];
  programas:  SelectOption[];
  dres:       DRE[];
  municipios: SelectOption[];
  status:     { id: number; tipo: string }[];
}

interface DemandaFormProps {
  demandaId?: number;   // se fornecido, modo edição
  defaultValues?: Partial<FormData>;
}

export function DemandaForm({ demandaId, defaultValues }: DemandaFormProps) {
  const router = useRouter();
  const [selects, setSelects] = useState<SelectsData | null>(null);
  const [loadingSelects, setLoadingSelects] = useState(true);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tipoAbrangencia: "TODOS_MUNICIPIOS",
      ...defaultValues,
    },
  });

  const tipoAbrangencia = watch("tipoAbrangencia");

  // Carrega selects
  useEffect(() => {
    fetch("/api/selects")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setSelects(json.data);
      })
      .catch(console.error)
      .finally(() => setLoadingSelects(false));
  }, []);

  async function onSubmit(data: FormData) {
    setServerError("");
    try {
      const url    = demandaId ? `/api/demandas/${demandaId}` : "/api/demandas";
      const method = demandaId ? "PUT" : "POST";

      const res  = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (!json.success) {
        setServerError(json.error ?? "Erro ao salvar demanda.");
        return;
      }

      router.push(`/demandas/${json.data.id}`);
      router.refresh();
    } catch {
      setServerError("Erro de conexão. Tente novamente.");
    }
  }

  if (loadingSelects) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-blue-900" />
        <span className="ml-2 text-gray-500 text-sm">Carregando formulário...</span>
      </div>
    );
  }

  const precisaMunicipio =
    tipoAbrangencia === "UNICO_MUNICIPIO" ||
    tipoAbrangencia === "MUNICIPIOS_SELECIONADOS";

  const precisaDRE = tipoAbrangencia === "TODOS_MUNICIPIOS_DRE";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {serverError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {serverError}
        </div>
      )}

      {/* ── Bloco 1: Identificação ─────────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide border-b pb-3">
          Identificação da Demanda
        </h2>

        {/* Título */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Título <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            maxLength={200}
            placeholder="Título da demanda (máx. 200 caracteres)"
            className={inputCls(!!errors.titulo)}
            {...register("titulo")}
          />
          <div className="flex justify-between">
            {errors.titulo
              ? <p className="text-xs text-red-600">{errors.titulo.message}</p>
              : <span />}
            <span className="text-xs text-gray-400">máx. 200</span>
          </div>
        </div>

        {/* Objetivo */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Objetivo <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            placeholder="Descreva o objetivo da demanda..."
            className={inputCls(!!errors.objetivo)}
            {...register("objetivo")}
          />
          {errors.objetivo && (
            <p className="text-xs text-red-600">{errors.objetivo.message}</p>
          )}
        </div>

        {/* Justificativa */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Justificativa <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            placeholder="Justifique a necessidade desta demanda..."
            className={inputCls(!!errors.justificativa)}
            {...register("justificativa")}
          />
          {errors.justificativa && (
            <p className="text-xs text-red-600">{errors.justificativa.message}</p>
          )}
        </div>

        {/* Canal Utilizado */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Canal Utilizado <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Ex: E-mail, Ofício, Sistema, Reunião..."
            className={inputCls(!!errors.canalUtilizado)}
            {...register("canalUtilizado")}
          />
          {errors.canalUtilizado && (
            <p className="text-xs text-red-600">{errors.canalUtilizado.message}</p>
          )}
        </div>

        {/* Entregas Verificáveis */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Entregas Verificáveis <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            placeholder="Liste as entregas esperadas e como serão verificadas..."
            className={inputCls(!!errors.entregasVerificaveis)}
            {...register("entregasVerificaveis")}
          />
          {errors.entregasVerificaveis && (
            <p className="text-xs text-red-600">{errors.entregasVerificaveis.message}</p>
          )}
        </div>
      </section>

      {/* ── Bloco 2: Enquadramento ─────────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide border-b pb-3">
          Enquadramento
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Política */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Política <span className="text-red-500">*</span>
            </label>
            <select className={inputCls(!!errors.politicaId)} {...register("politicaId")}>
              <option value="">Selecione...</option>
              {selects?.politicas.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
            {errors.politicaId && (
              <p className="text-xs text-red-600">{errors.politicaId.message}</p>
            )}
          </div>

          {/* Programa */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Programa <span className="text-red-500">*</span>
            </label>
            <select className={inputCls(!!errors.programaId)} {...register("programaId")}>
              <option value="">Selecione...</option>
              {selects?.programas.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
            {errors.programaId && (
              <p className="text-xs text-red-600">{errors.programaId.message}</p>
            )}
          </div>
        </div>
      </section>

      {/* ── Bloco 3: Abrangência ───────────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide border-b pb-3">
          Abrangência Territorial
        </h2>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Tipo de Abrangência <span className="text-red-500">*</span>
          </label>
          <select className={inputCls(false)} {...register("tipoAbrangencia")}>
            {Object.entries(ABRANGENCIA_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        {/* Município único */}
        {precisaMunicipio && (
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Município <span className="text-red-500">*</span>
            </label>
            <select
              className={inputCls(!!errors.municipioId)}
              {...register("municipioId")}
            >
              <option value="">Selecione o município...</option>
              {selects?.municipios.map((m) => (
                <option key={m.id} value={m.id}>{m.nome}</option>
              ))}
            </select>
            {errors.municipioId && (
              <p className="text-xs text-red-600">{errors.municipioId.message}</p>
            )}
          </div>
        )}

        {/* DRE */}
        {precisaDRE && (
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              DRE <span className="text-red-500">*</span>
            </label>
            <select
              className={inputCls(false)}
              onChange={(e) => setValue("municipioId", parseInt(e.target.value) || null)}
            >
              <option value="">Selecione a DRE...</option>
              {selects?.dres.map((d) => (
                <option key={d.id} value={d.id}>{d.nome}</option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* ── Bloco 4: Período e Orientações ────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide border-b pb-3">
          Período e Orientações
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Data de Início <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className={inputCls(!!errors.dataInicio)}
              {...register("dataInicio")}
            />
            {errors.dataInicio && (
              <p className="text-xs text-red-600">{errors.dataInicio.message as string}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Data de Término <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className={inputCls(!!errors.dataTermino)}
              {...register("dataTermino")}
            />
            {errors.dataTermino && (
              <p className="text-xs text-red-600">{errors.dataTermino.message as string}</p>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Orientações{" "}
            <span className="text-gray-400 font-normal">(opcional, máx. 200 caracteres)</span>
          </label>
          <input
            type="text"
            maxLength={200}
            placeholder="Orientações adicionais..."
            className={inputCls(!!errors.orientacoes)}
            {...register("orientacoes")}
          />
          {errors.orientacoes && (
            <p className="text-xs text-red-600">{errors.orientacoes.message}</p>
          )}
        </div>
      </section>

      {/* ── Ações ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white
            font-medium px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {isSubmitting
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : <Save className="h-4 w-4" />}
          {isSubmitting
            ? "Salvando..."
            : demandaId ? "Salvar Alterações" : "Criar Demanda"}
        </button>
      </div>
    </form>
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
