import type { Table } from 'dexie';
import type {
  Calculation,
  Company,
  Setting,
  Simulation,
} from '../../../core/domain/records';
import type {
  CalculationRepository,
  CompanyRepository,
  SettingsRepository,
  SimulationRepository,
} from '../../../core/repositories/contracts';
import { db } from './database';

class DexieRepository<T, TKey extends string> {
  constructor(protected readonly table: Table<T, TKey>) {}

  get(id: TKey): Promise<T | undefined> {
    return this.table.get(id);
  }

  list(): Promise<T[]> {
    return this.table.toArray();
  }

  put(record: T): Promise<TKey> {
    return this.table.put(record);
  }

  async delete(id: TKey): Promise<void> {
    await this.table.delete(id);
  }
}

export class IndexedDbCompanyRepository
  extends DexieRepository<Company, string>
  implements CompanyRepository
{
  constructor() {
    super(db.companies);
  }

  async search(query: string): Promise<Company[]> {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    const cnpjQuery = query
      .replace(/[^a-z0-9]/gi, '')
      .toLocaleUpperCase('pt-BR');
    const companies = await this.list();
    if (!normalized) return companies;
    return companies.filter(
      (company) =>
        company.name.toLocaleLowerCase('pt-BR').includes(normalized) ||
        (company.taxId
          ?.replace(/[^a-z0-9]/gi, '')
          .toLocaleUpperCase('pt-BR')
          .includes(cnpjQuery) ??
          false),
    );
  }

  async delete(id: string): Promise<void> {
    await db.transaction(
      'rw',
      db.companies,
      db.calculations,
      db.simulations,
      async () => {
        await db.calculations
          .where('companyId')
          .equals(id)
          .modify((record) => {
            delete record.companyId;
          });
        await db.simulations
          .where('companyId')
          .equals(id)
          .modify((record) => {
            delete record.companyId;
          });
        await db.companies.delete(id);
      },
    );
  }
}

export class IndexedDbCalculationRepository
  extends DexieRepository<Calculation, string>
  implements CalculationRepository
{
  constructor() {
    super(db.calculations);
  }

  listByCompanyId(companyId: string): Promise<Calculation[]> {
    return db.calculations.where('companyId').equals(companyId).toArray();
  }
}

export class IndexedDbSimulationRepository
  extends DexieRepository<Simulation, string>
  implements SimulationRepository
{
  constructor() {
    super(db.simulations);
  }

  listByCompanyId(companyId: string): Promise<Simulation[]> {
    return db.simulations.where('companyId').equals(companyId).toArray();
  }
}

export class IndexedDbSettingsRepository implements SettingsRepository {
  async get(key: string): Promise<Setting | undefined> {
    return db.settings.get(key);
  }
  list(): Promise<Setting[]> {
    return db.settings.toArray();
  }
  put(setting: Setting): Promise<string> {
    return db.settings.put(setting);
  }
  async delete(key: string): Promise<void> {
    await db.settings.delete(key);
  }
}
