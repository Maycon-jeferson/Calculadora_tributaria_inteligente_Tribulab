'use client';

import { useRef, useState } from 'react';
import {
  ArrowDownToLine,
  FileJson2,
  LoaderCircle,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { createBackupJson, restoreBackupJson } from './backup-service';

const MAX_BACKUP_BYTES = 25 * 1024 * 1024;

export function BackupWorkspace() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function exportBackup() {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const { IndexedDbBackupRepository } =
        await import('@/infrastructure/database/indexeddb/backup-repository');
      const json = await createBackupJson(new IndexedDbBackupRepository());
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tributolab-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage('Backup exportado. Guarde o arquivo em um local seguro.');
    } catch {
      setError('Não foi possível criar o backup dos dados locais.');
    } finally {
      setBusy(false);
    }
  }

  async function importBackup(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setMessage('');
    setError('');
    try {
      if (file.size > MAX_BACKUP_BYTES) {
        throw new Error('O arquivo ultrapassa o limite de 25 MB.');
      }
      const json = await file.text();
      const { IndexedDbBackupRepository } =
        await import('@/infrastructure/database/indexeddb/backup-repository');
      const result = await restoreBackupJson(
        json,
        new IndexedDbBackupRepository(),
      );
      const total = Object.values(result).reduce(
        (sum, count) => sum + count,
        0,
      );
      setMessage(
        `Backup restaurado: ${total} registros adicionados. Os dados anteriores foram preservados.`,
      );
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'BackupConflictError') {
        setError(
          `${cause.message} Nenhum dado do arquivo foi importado; os registros existentes foram preservados.`,
        );
      } else if (
        cause instanceof Error &&
        cause.name === 'BackupIntegrityError'
      ) {
        setError(
          `Backup incompleto: ${cause.message} Nenhum dado foi alterado.`,
        );
      } else {
        setError(
          cause instanceof Error
            ? cause.message
            : 'Não foi possível importar este arquivo.',
        );
      }
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
            <ArrowDownToLine size={19} />
          </span>
          <CardTitle className="text-lg">Exportar backup</CardTitle>
          <CardDescription>
            Baixe uma cópia JSON de empresas, cálculos, simulações e
            configurações deste dispositivo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => void exportBackup()} disabled={busy}>
            {busy ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <FileJson2 size={16} />
            )}
            Baixar arquivo JSON
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-800">
            <Upload size={19} />
          </span>
          <CardTitle className="text-lg">Importar backup</CardTitle>
          <CardDescription>
            Restaure registros de um arquivo TributoLab JSON. O arquivo é
            validado antes de qualquer gravação.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            aria-label="Selecionar arquivo JSON de backup"
            onChange={(event) =>
              void importBackup(event.currentTarget.files?.[0])
            }
          />
          <Button
            variant="secondary"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
          >
            {busy ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Upload size={16} />
            )}
            Escolher arquivo JSON
          </Button>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Até 25 MB. Se alguma chave já existir, a importação inteira será
            recusada sem substituir dados.
          </p>
        </CardContent>
      </Card>

      {(message || error) && (
        <div
          className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm lg:col-span-2 ${error ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-900'}`}
          role={error ? 'alert' : 'status'}
          aria-live="polite"
        >
          {!error && <ShieldCheck size={17} className="mt-0.5 shrink-0" />}
          <span>{error || message}</span>
        </div>
      )}
    </div>
  );
}
