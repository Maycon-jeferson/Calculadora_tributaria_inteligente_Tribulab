import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { LocalRecordPanel } from '@/modules/shared/local-record-panel';
import { ThemeSelector } from '@/modules/shared/theme-manager';

export const metadata: Metadata = {
  title: 'Configurações',
  description: 'Preferências locais do TributoLab.',
};

export default function SettingsPage() {
  return (
    <AppShell activePath="/configuracoes" title="Configurações">
      <PageHeading
        eyebrow="Preferências"
        title="Configurações"
        description="Preferências gravadas localmente e padrões regionais da aplicação."
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Idioma</p>
          <p className="mt-1 text-sm font-semibold">Português brasileiro</p>
        </div>
        <div className="mb-6">
          <ThemeSelector />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Moeda</p>
          <p className="mt-1 text-sm font-semibold">Real brasileiro (BRL)</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Data</p>
          <p className="mt-1 text-sm font-semibold">DD/MM/AAAA</p>
        </div>
      </div>
      <h2 className="mb-3 text-sm font-semibold text-slate-900">
        Preferências salvas
      </h2>
      <LocalRecordPanel kind="settings" />
    </AppShell>
  );
}
