import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { CompanyForm } from '@/modules/companies/company-form';

export const metadata: Metadata = {
  title: 'Cadastrar empresa',
};

export default function NewCompanyPage() {
  return (
    <AppShell activePath="/empresas" title="Empresas">
      <PageHeading
        eyebrow="Empresas"
        title="Nova empresa"
        description="Cadastro local com identificação fiscal e regime tributário."
      />
      <CompanyForm />
    </AppShell>
  );
}
