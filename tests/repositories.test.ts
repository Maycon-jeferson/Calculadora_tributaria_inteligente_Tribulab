import { afterEach, describe, expect, it } from 'vitest';
import { TributoLabDatabase } from '../src/infrastructure/database/indexeddb/database';
import {
  IndexedDbCalculationRepository,
  IndexedDbCompanyRepository,
  IndexedDbSettingsRepository,
  IndexedDbSimulationRepository,
} from '../src/infrastructure/database/indexeddb/repositories';
import { db } from '../src/infrastructure/database/indexeddb/database';

afterEach(async () => {
  await db.transaction(
    'rw',
    db.companies,
    db.calculations,
    db.simulations,
    db.settings,
    async () => {
      await Promise.all([
        db.companies.clear(),
        db.calculations.clear(),
        db.simulations.clear(),
        db.settings.clear(),
      ]);
    },
  );
});

describe('repositórios IndexedDB', () => {
  it('cria, consulta, lista e remove empresas', async () => {
    const repository = new IndexedDbCompanyRepository();
    const company = {
      id: 'company-1',
      name: 'Empresa Teste',
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };
    await repository.put(company);
    expect(await repository.get(company.id)).toEqual(company);
    expect(await repository.list()).toEqual([company]);
    await repository.delete(company.id);
    expect(await repository.get(company.id)).toBeUndefined();
  });

  it('persiste registros após fechar e reabrir a conexão', async () => {
    const company = {
      id: 'reopen-1',
      name: 'Persistente',
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };
    await new IndexedDbCompanyRepository().put(company);
    db.close();

    const reopened = new TributoLabDatabase();
    await reopened.open();
    expect(await reopened.companies.get(company.id)).toEqual(company);
    reopened.close();
    await db.open();
  });

  it('persiste cálculos, simulações e configurações por suas chaves', async () => {
    const calculation = new IndexedDbCalculationRepository();
    const simulation = new IndexedDbSimulationRepository();
    const settings = new IndexedDbSettingsRepository();
    await calculation.put({
      id: 'calc-1',
      type: 'estimativa',
      referencePeriod: '2026-01',
      inputs: {},
      result: { total: 123.45 },
      createdAt: '2026-01-01',
    });
    await simulation.put({
      id: 'sim-1',
      name: 'Cenário A',
      scenario: { revenue: 1000 },
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    });
    await settings.put({
      key: 'locale',
      value: 'pt-BR',
      updatedAt: '2026-01-01',
    });
    expect((await calculation.get('calc-1'))?.result.total).toBe(123.45);
    expect((await simulation.get('sim-1'))?.name).toBe('Cenário A');
    expect((await settings.get('locale'))?.value).toBe('pt-BR');
  });

  it('atualiza a mesma chave sem duplicar o registro', async () => {
    const repository = new IndexedDbSettingsRepository();
    await repository.put({
      key: 'theme',
      value: 'claro',
      updatedAt: '2026-01-01',
    });
    await repository.put({
      key: 'theme',
      value: 'escuro',
      updatedAt: '2026-01-02',
    });
    expect(await repository.list()).toHaveLength(1);
    expect((await repository.get('theme'))?.value).toBe('escuro');
  });
});
