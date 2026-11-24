import type { BackupData } from '@/core/domain/backup';
import type { BackupRepository } from '@/core/repositories/contracts';
import { db } from './database';

export class BackupConflictError extends Error {
  constructor(readonly tableName: string) {
    super(`O backup contém registros que já existem em ${tableName}.`);
    this.name = 'BackupConflictError';
  }
}

export class BackupIntegrityError extends Error {
  constructor(readonly companyId: string) {
    super(`Não existe uma empresa para o identificador ${companyId}.`);
    this.name = 'BackupIntegrityError';
  }
}

export class IndexedDbBackupRepository implements BackupRepository {
  async readAll(): Promise<BackupData> {
    return db.transaction(
      'r',
      db.companies,
      db.calculations,
      db.simulations,
      db.settings,
      async () => ({
        companies: await db.companies.toArray(),
        calculations: await db.calculations.toArray(),
        simulations: await db.simulations.toArray(),
        settings: await db.settings.toArray(),
      }),
    );
  }

  async insertAll(data: BackupData): Promise<void> {
    await db.transaction(
      'rw',
      db.companies,
      db.calculations,
      db.simulations,
      db.settings,
      async () => {
        const hasConflict = async <T extends { id: string }>(
          table:
            | typeof db.companies
            | typeof db.calculations
            | typeof db.simulations,
          records: T[],
        ) => {
          if (records.length === 0) return false;
          const found = await table.bulkGet(records.map((record) => record.id));
          return found.some((record) => record !== undefined);
        };

        if (await hasConflict(db.companies, data.companies)) {
          throw new BackupConflictError('empresas');
        }
        if (await hasConflict(db.calculations, data.calculations)) {
          throw new BackupConflictError('cálculos');
        }
        if (await hasConflict(db.simulations, data.simulations)) {
          throw new BackupConflictError('simulações');
        }
        if (data.settings.length > 0) {
          const found = await db.settings.bulkGet(
            data.settings.map((setting) => setting.key),
          );
          if (found.some((setting) => setting !== undefined)) {
            throw new BackupConflictError('configurações');
          }
        }

        const existingCompanies = await db.companies
          .toCollection()
          .primaryKeys();
        const availableCompanyIds = new Set([
          ...existingCompanies,
          ...data.companies.map((company) => company.id),
        ]);
        const references = [
          ...data.calculations.map((item) => item.companyId),
          ...data.simulations.map((item) => item.companyId),
        ];
        const missingCompany = references.find(
          (companyId) => companyId && !availableCompanyIds.has(companyId),
        );
        if (missingCompany) throw new BackupIntegrityError(missingCompany);

        if (data.companies.length) await db.companies.bulkAdd(data.companies);
        if (data.calculations.length)
          await db.calculations.bulkAdd(data.calculations);
        if (data.simulations.length)
          await db.simulations.bulkAdd(data.simulations);
        if (data.settings.length) await db.settings.bulkAdd(data.settings);
      },
    );
  }
}
