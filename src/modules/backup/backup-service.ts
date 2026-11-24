import type { BackupDocument, BackupImportResult } from '@/core/domain/backup';
import type { BackupRepository } from '@/core/repositories/contracts';
import {
  backupDocumentSchema,
  type ValidBackupDocument,
} from '@/core/validation/backup-schema';

export class InvalidBackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidBackupError';
  }
}

function parseBackupJson(json: string): ValidBackupDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new InvalidBackupError('O arquivo não contém um JSON válido.');
  }

  const result = backupDocumentSchema.safeParse(parsed);
  if (!result.success) {
    const details = result.error.issues
      .slice(0, 3)
      .map((issue) => {
        const path = issue.path.length ? `${issue.path.join('.')}: ` : '';
        return `${path}${issue.message}`;
      })
      .join(' ');
    throw new InvalidBackupError(`Estrutura de backup inválida. ${details}`);
  }

  return result.data;
}

export async function createBackupJson(
  repository: BackupRepository,
  exportedAt = new Date(),
): Promise<string> {
  const document: BackupDocument = {
    format: 'tributolab-backup',
    version: 1,
    exportedAt: exportedAt.toISOString(),
    data: await repository.readAll(),
  };
  const validated = backupDocumentSchema.parse(document);
  return JSON.stringify(validated, null, 2);
}

export async function restoreBackupJson(
  json: string,
  repository: BackupRepository,
): Promise<BackupImportResult> {
  const backup = parseBackupJson(json);
  await repository.insertAll(backup.data);
  return {
    companies: backup.data.companies.length,
    calculations: backup.data.calculations.length,
    simulations: backup.data.simulations.length,
    settings: backup.data.settings.length,
  };
}
