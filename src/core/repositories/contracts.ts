import type {
  Calculation,
  Company,
  Setting,
  Simulation,
} from '../domain/records';
import type { BackupData } from '../domain/backup';

export interface Repository<T, TKey extends string = string> {
  get(id: TKey): Promise<T | undefined>;
  list(): Promise<T[]>;
  put(record: T): Promise<TKey>;
  delete(id: TKey): Promise<void>;
}

export interface CompanyRepository {
  get(id: string): Promise<Company | undefined>;
  list(): Promise<Company[]>;
  search(query: string): Promise<Company[]>;
  put(record: Company): Promise<string>;
  delete(id: string): Promise<void>;
}

export interface CalculationRepository {
  get(id: string): Promise<Calculation | undefined>;
  list(): Promise<Calculation[]>;
  listByCompanyId(companyId: string): Promise<Calculation[]>;
  put(record: Calculation): Promise<string>;
  delete(id: string): Promise<void>;
}

export interface SimulationRepository {
  get(id: string): Promise<Simulation | undefined>;
  list(): Promise<Simulation[]>;
  listByCompanyId(companyId: string): Promise<Simulation[]>;
  put(record: Simulation): Promise<string>;
  delete(id: string): Promise<void>;
}

export interface SettingsRepository {
  get(key: string): Promise<Setting | undefined>;
  list(): Promise<Setting[]>;
  put(setting: Setting): Promise<string>;
  delete(key: string): Promise<void>;
}

export interface BackupRepository {
  readAll(): Promise<BackupData>;
  insertAll(data: BackupData): Promise<void>;
}
