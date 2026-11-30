"use client";

interface PasswordStrengthProps {
  password: string;
}

interface Criterio {
  label: string;
  ok:    boolean;
}

function avaliarSenha(senha: string): { forca: number; criterios: Criterio[] } {
  const criterios: Criterio[] = [
    { label: "Mínimo 8 caracteres",          ok: senha.length >= 8 },
    { label: "Letra maiúscula (A-Z)",         ok: /[A-Z]/.test(senha) },
    { label: "Número (0-9)",                  ok: /[0-9]/.test(senha) },
    { label: "Caractere especial (!@#$...)",  ok: /[^A-Za-z0-9]/.test(senha) },
  ];
  const forca = criterios.filter((c) => c.ok).length;
  return { forca, criterios };
}

const FORCA_CONFIG = [
  { label: "Muito fraca", color: "bg-red-500",    text: "text-red-600"    },
  { label: "Fraca",       color: "bg-orange-400",  text: "text-orange-600" },
  { label: "Razoável",    color: "bg-yellow-400",  text: "text-yellow-600" },
  { label: "Forte",       color: "bg-blue-500",    text: "text-blue-600"   },
  { label: "Muito forte", color: "bg-green-500",   text: "text-green-600"  },
];

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null;

  const { forca, criterios } = avaliarSenha(password);
  const config = FORCA_CONFIG[forca] ?? FORCA_CONFIG[0];

  return (
    <div className="mt-2 space-y-2">
      {/* Barra de força */}
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              n <= forca ? config.color : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {/* Label de força */}
      <p className={`text-xs font-medium ${config.text}`}>{config.label}</p>

      {/* Checklist de critérios */}
      <ul className="space-y-0.5">
        {criterios.map((c) => (
          <li
            key={c.label}
            className={`text-xs flex items-center gap-1.5 ${
              c.ok ? "text-green-600" : "text-gray-400"
            }`}
          >
            <span>{c.ok ? "✓" : "○"}</span>
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
