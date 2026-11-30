/**
 * Validação de CPF — algoritmo oficial da Receita Federal Brasileira.
 * Verifica os dois dígitos verificadores.
 */
export function validarCPF(cpf: string): boolean {
  // Remove máscara
  const numeros = cpf.replace(/\D/g, "");

  // Deve ter 11 dígitos
  if (numeros.length !== 11) return false;

  // Rejeita sequências repetidas (111.111.111-11, etc.)
  if (/^(\d)\1{10}$/.test(numeros)) return false;

  // Calcula 1º dígito verificador
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(numeros[i]) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(numeros[9])) return false;

  // Calcula 2º dígito verificador
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(numeros[i]) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(numeros[10])) return false;

  return true;
}

/** Formata CPF para o padrão 000.000.000-00 */
export function formatarCPF(cpf: string): string {
  const n = cpf.replace(/\D/g, "").slice(0, 11);
  return n
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

/** Remove máscara do CPF */
export function limparCPF(cpf: string): string {
  return cpf.replace(/\D/g, "");
}
