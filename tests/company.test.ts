import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import type { Company } from '../src/core/domain/records';
import {
  IndexedDbCompanyRepository,
  IndexedDbCalculationRepository,
  IndexedDbSimulationRepository,
} from '../src/infrastructure/database/indexeddb/repositories';
import {
  TributoLabDatabase,
  db,
} from '../src/infrastructure/database/indexeddb/database';

const timestamp = '2026-11-24T12:00:00.000Z';
const company: Company = {
  id: 'company-relations',
  name: 'Empresa Relacionada',
  taxId: '11222333000181',
  taxRegime: 'lucro_presumido',
  createdAt: timestamp,
  updatedAt: timestamp,
};

afterEach(async () => {
  await db.transaction(
    'rw',
    db.companies,
    db.calculations,
    db.simulations,
    async () => {
      await db.companies.clear();
      await db.calculations.clear();
      await db.simulations.clear();
    },
  );
});

describe('cadastro de empresas', () => {
  it('edita dados preservando o identificador e pesquisa por nome ou CNPJ', async () => {
    const repository = new IndexedDbCompanyRepository();
    await repository.put(company);
    await repository.put({
      ...company,
      name: 'Nome atualizado',
      updatedAt: '2026-11-25T12:00:00.000Z',
    });
    expect(await repository.search('ATUALIZADO')).toMatchObject([
      { id: company.id, name: 'Nome atualizado' },
    ]);
    expect(await repository.search('11.222.333')).toMatchObject([
      { id: company.id },
    ]);
    expect(await repository.list()).toHaveLength(1);
  });

  it('lista registros relacionados e preserva cálculos e simulações ao remover empresa', async () => {
    await db.companies.add(company);
    await db.calculations.add({
      id: 'calc-related',
      companyId: company.id,
      type: 'apuração',
      referencePeriod: '2026-10',
      inputs: {},
      result: {},
      createdAt: timestamp,
    });
    await db.simulations.add({
      id: 'sim-related',
      companyId: company.id,
      name: 'Cenário',
      scenario: {},
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    expect(
      await new IndexedDbCalculationRepository().listByCompanyId(company.id),
    ).toHaveLength(1);
    expect(
      await new IndexedDbSimulationRepository().listByCompanyId(company.id),
    ).toHaveLength(1);

    await new IndexedDbCompanyRepository().delete(company.id);
    expect(await db.companies.get(company.id)).toBeUndefined();
    expect(await db.calculations.get('calc-related')).not.toHaveProperty(
      'companyId',
    );
    expect(await db.simulations.get('sim-related')).not.toHaveProperty(
      'companyId',
    );
  });

  it('migra cadastros legados para o regime “Não informado”', async () => {
    const databaseName = 'TributoLab-company-v1-migration';
    const legacy = new Dexie(databaseName);
    legacy.version(1).stores({
      companies: '&id, name, taxId, updatedAt',
      calculations: '&id, companyId, type, referencePeriod, createdAt',
      simulations: '&id, companyId, name, updatedAt',
      settings: '&key, updatedAt',
    });
    await legacy.table('companies').add({
      id: 'legacy-1',
      name: 'Legada',
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    legacy.close();

    const migrated = new TributoLabDatabase(databaseName);
    await migrated.open();
    expect(await migrated.companies.get('legacy-1')).toMatchObject({
      taxRegime: 'nao_informado',
    });
    migrated.close();
    await Dexie.delete(databaseName);
  });
});
