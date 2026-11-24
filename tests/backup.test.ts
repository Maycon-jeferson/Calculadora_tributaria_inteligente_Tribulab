import { afterEach, describe, expect, it } from 'vitest';
import { IndexedDbBackupRepository } from '../src/infrastructure/database/indexeddb/backup-repository';
import { db } from '../src/infrastructure/database/indexeddb/database';
import {
  createBackupJson,
  InvalidBackupError,
  restoreBackupJson,
} from '../src/modules/backup/backup-service';

const timestamp = '2026-01-15T12:00:00.000Z';
const company = {
  id: 'company-1',
  name: 'Empresa para backup',
  taxId: '12.345.678/0001-99',
  createdAt: timestamp,
  updatedAt: timestamp,
};

async function clearDatabase() {
  await db.transaction(
    'rw',
    db.companies,
    db.calculations,
    db.simulations,
    db.settings,
    async () => {
      await db.companies.clear();
      await db.calculations.clear();
      await db.simulations.clear();
      await db.settings.clear();
    },
  );
}

afterEach(clearDatabase);

describe('backup JSON', () => {
  it('exporta, limpa os dados e restaura todas as coleções com integridade', async () => {
    await db.companies.add(company);
    await db.calculations.add({
      id: 'calculation-1',
      companyId: company.id,
      type: 'estimativa',
      referencePeriod: '2026-01',
      inputs: { receita: 12500.75, ativo: true },
      result: { tributo: 1500.09 },
      createdAt: timestamp,
    });
    await db.simulations.add({
      id: 'simulation-1',
      companyId: company.id,
      name: 'Cenário base',
      scenario: { receita: 14000 },
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    await db.settings.add({
      key: 'theme',
      value: 'claro',
      updatedAt: timestamp,
    });

    const repository = new IndexedDbBackupRepository();
    const backupJson = await createBackupJson(repository, new Date(timestamp));
    const backup = JSON.parse(backupJson) as {
      format: string;
      version: number;
    };
    expect(backup).toMatchObject({ format: 'tributolab-backup', version: 1 });

    await clearDatabase();
    expect(await repository.readAll()).toEqual({
      companies: [],
      calculations: [],
      simulations: [],
      settings: [],
    });

    const restored = await restoreBackupJson(backupJson, repository);
    expect(restored).toEqual({
      companies: 1,
      calculations: 1,
      simulations: 1,
      settings: 1,
    });
    expect(await repository.readAll()).toEqual({
      companies: [company],
      calculations: [
        {
          id: 'calculation-1',
          companyId: company.id,
          type: 'estimativa',
          referencePeriod: '2026-01',
          inputs: { receita: 12500.75, ativo: true },
          result: { tributo: 1500.09 },
          createdAt: timestamp,
        },
      ],
      simulations: [
        {
          id: 'simulation-1',
          companyId: company.id,
          name: 'Cenário base',
          scenario: { receita: 14000 },
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      ],
      settings: [{ key: 'theme', value: 'claro', updatedAt: timestamp }],
    });
  });

  it('rejeita JSON malformado sem alterar os registros locais', async () => {
    await db.companies.add(company);
    await expect(
      restoreBackupJson('{arquivo inválido', new IndexedDbBackupRepository()),
    ).rejects.toBeInstanceOf(InvalidBackupError);
    expect(await db.companies.toArray()).toEqual([company]);
  });

  it('rejeita conflito sem mesclar parcialmente nem sobrescrever registros', async () => {
    await db.companies.add(company);
    const document = {
      format: 'tributolab-backup',
      version: 1,
      exportedAt: timestamp,
      data: {
        companies: [company, { ...company, id: 'company-2', name: 'Outra' }],
        calculations: [],
        simulations: [],
        settings: [],
      },
    };
    await expect(
      restoreBackupJson(
        JSON.stringify(document),
        new IndexedDbBackupRepository(),
      ),
    ).rejects.toThrow(/já existem/);
    expect(await db.companies.toArray()).toEqual([company]);
  });

  it('rejeita arquivo com versão desconhecida ou referência quebrada', async () => {
    const base = {
      format: 'tributolab-backup',
      version: 1,
      exportedAt: timestamp,
      data: { companies: [], calculations: [], simulations: [], settings: [] },
    };
    await expect(
      restoreBackupJson(
        JSON.stringify({ ...base, version: 99 }),
        new IndexedDbBackupRepository(),
      ),
    ).rejects.toBeInstanceOf(InvalidBackupError);

    const brokenReference = {
      ...base,
      data: {
        ...base.data,
        calculations: [
          {
            id: 'calc-1',
            companyId: 'missing-company',
            type: 'estimativa',
            referencePeriod: '2026-01',
            inputs: {},
            result: {},
            createdAt: timestamp,
          },
        ],
      },
    };
    await expect(
      restoreBackupJson(
        JSON.stringify(brokenReference),
        new IndexedDbBackupRepository(),
      ),
    ).rejects.toBeInstanceOf(InvalidBackupError);
    expect(await new IndexedDbBackupRepository().readAll()).toEqual(base.data);
  });
});
