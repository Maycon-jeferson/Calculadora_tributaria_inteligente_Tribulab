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
}

export class IndexedDbCalculationRepository
  extends DexieRepository<Calculation, string>
  implements CalculationRepository
{
  constructor() {
    super(db.calculations);
  }
}

export class IndexedDbSimulationRepository
  extends DexieRepository<Simulation, string>
  implements SimulationRepository
{
  constructor() {
    super(db.simulations);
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
