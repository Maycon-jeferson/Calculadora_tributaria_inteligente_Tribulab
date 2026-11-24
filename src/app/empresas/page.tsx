import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { CompanyWorkspace } from '@/modules/companies/company-workspace';

export const metadata: Metadata = {
  title: 'Empresas',
  description: 'Cadastre empresas armazenadas somente neste dispositivo.',
};

export default function CompaniesPage() {
  return (
    <AppShell activePath="/empresas" title="Empresas">
      <PageHeading
        eyebrow="Workspace"
        title="Empresas"
        description="Cadastre e organize empresas salvas somente neste dispositivo."
      />
      <CompanyWorkspace />
    </AppShell>
  );
}
