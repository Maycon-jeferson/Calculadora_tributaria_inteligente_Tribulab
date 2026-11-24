import type { Calculation, Company, Setting, Simulation } from './records';

export interface BackupData {
  companies: Company[];
  calculations: Calculation[];
  simulations: Simulation[];
  settings: Setting[];
}

export interface BackupDocument {
  format: 'tributolab-backup';
  version: 1;
  exportedAt: string;
  data: BackupData;
}

export interface BackupImportResult {
  companies: number;
  calculations: number;
  simulations: number;
  settings: number;
}
