import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { BackupWorkspace } from '@/modules/backup/backup-workspace';

export const metadata: Metadata = {
  title: 'Backup',
  description: 'Exporte e restaure uma cópia local dos dados TributoLab.',
};

export default function BackupPage() {
  return (
    <AppShell activePath="/backup" title="Backup">
      <div className="mb-8">
        <p className="text-xs font-bold tracking-[0.15em] text-emerald-800 uppercase">
          Seus dados
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
          Backup e restauração
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Seus dados ficam neste dispositivo. Exporte uma cópia para guardar ou
          transferir e restaure quando precisar.
        </p>
      </div>
      <BackupWorkspace />
    </AppShell>
  );
}
