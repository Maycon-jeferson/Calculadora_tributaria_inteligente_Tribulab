import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { CompanyWorkspace } from '@/modules/companies/company-workspace';

export const metadata: Metadata = {
  title: 'Empresas',
  description: 'Cadastre empresas armazenadas somente neste dispositivo.',
};

export default function CompaniesPage() {
  return (
    <AppShell>
      <div className="mb-8">
        <p className="text-xs font-bold tracking-[0.15em] text-emerald-800 uppercase">
          Workspace
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
          Empresas
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Cadastre uma empresa e confirme que os dados continuam disponíveis
          depois de recarregar esta página.
        </p>
      </div>
      <CompanyWorkspace />
    </AppShell>
  );
}
