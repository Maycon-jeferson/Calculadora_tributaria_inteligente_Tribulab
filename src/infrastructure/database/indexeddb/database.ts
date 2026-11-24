import Dexie, { type Table } from 'dexie';
import type {
  Calculation,
  Company,
  Setting,
  Simulation,
} from '../../../core/domain/records';

export class TributoLabDatabase extends Dexie {
  companies!: Table<Company, string>;
  calculations!: Table<Calculation, string>;
  simulations!: Table<Simulation, string>;
  settings!: Table<Setting, string>;

  constructor(name = 'TributoLab') {
    super(name);

    // Increment the version and add an explicit upgrade() when changing the schema.
    this.version(1).stores({
      companies: '&id, name, taxId, updatedAt',
      calculations: '&id, companyId, type, referencePeriod, createdAt',
      simulations: '&id, companyId, name, updatedAt',
      settings: '&key, updatedAt',
    });

    this.version(2)
      .stores({
        companies: '&id, name, taxId, taxRegime, updatedAt',
        calculations: '&id, companyId, type, referencePeriod, createdAt',
        simulations: '&id, companyId, name, updatedAt',
        settings: '&key, updatedAt',
      })
      .upgrade(async (transaction) => {
        await transaction
          .table('companies')
          .toCollection()
          .modify((company) => {
            company.taxRegime ??= 'nao_informado';
          });
      });
  }
}

export const db = new TributoLabDatabase();
