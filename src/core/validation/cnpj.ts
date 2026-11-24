const CNPJ_PATTERN = /^[A-Z0-9]{12}[0-9]{2}$/;

export function normalizeCnpj(value: string): string {
  return value.replace(/[^a-z0-9]/gi, '').toLocaleUpperCase('pt-BR');
}

export function formatCnpj(value: string): string {
  const normalized = normalizeCnpj(value).slice(0, 14);
  if (normalized.length <= 2) return normalized;
  if (normalized.length <= 5)
    return `${normalized.slice(0, 2)}.${normalized.slice(2)}`;
  if (normalized.length <= 8)
    return `${normalized.slice(0, 2)}.${normalized.slice(2, 5)}.${normalized.slice(5)}`;
  if (normalized.length <= 12)
    return `${normalized.slice(0, 2)}.${normalized.slice(2, 5)}.${normalized.slice(5, 8)}/${normalized.slice(8)}`;
  return `${normalized.slice(0, 2)}.${normalized.slice(2, 5)}.${normalized.slice(5, 8)}/${normalized.slice(8, 12)}-${normalized.slice(12)}`;
}

function calculateDigit(base: string): number {
  let sum = 0;
  for (let offset = 0; offset < base.length; offset += 1) {
    const character = base[base.length - 1 - offset];
    const value = character.charCodeAt(0) - 48;
    const weight = (offset % 8) + 2;
    sum += value * weight;
  }
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

export function isValidCnpj(value: string): boolean {
  const cnpj = normalizeCnpj(value);
  if (!CNPJ_PATTERN.test(cnpj)) return false;
  const base = cnpj.slice(0, 12);
  if (/^([A-Z0-9])\1{11}$/.test(base)) return false;
  const firstDigit = calculateDigit(base);
  const secondDigit = calculateDigit(`${base}${firstDigit}`);
  return cnpj.endsWith(`${firstDigit}${secondDigit}`);
}
