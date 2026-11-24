import { describe, expect, it } from 'vitest';
import {
  formatCnpj,
  isValidCnpj,
  normalizeCnpj,
} from '../src/core/validation/cnpj';

describe('validação de CNPJ', () => {
  it('valida CNPJ numérico legado', () => {
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true);
  });

  it('valida CNPJ alfanumérico pelo módulo 11', () => {
    expect(isValidCnpj('12.ABC.345/01DE-35')).toBe(true);
  });

  it('rejeita dígitos verificadores incorretos e sequências repetidas', () => {
    expect(isValidCnpj('11.222.333/0001-80')).toBe(false);
    expect(isValidCnpj('11.111.111/1111-11')).toBe(false);
  });

  it('normaliza, formata e limita a entrada às 14 posições', () => {
    expect(normalizeCnpj('12.abc.345/01de-35')).toBe('12ABC34501DE35');
    expect(formatCnpj('12abc34501de35')).toBe('12.ABC.345/01DE-35');
    expect(formatCnpj('12abc34501de35EXTRA')).toBe('12.ABC.345/01DE-35');
  });
});
