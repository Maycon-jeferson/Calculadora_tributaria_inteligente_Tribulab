import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { CompanyForm } from '@/modules/companies/company-form';

export const metadata: Metadata = {
  title: 'Editar empresa',
};

export default async function EditCompanyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell activePath="/empresas" title="Empresas">
      <PageHeading
        eyebrow="Empresas"
        title="Editar cadastro"
        description="Altere os campos desejados e confirme antes de salvar."
      />
      <CompanyForm companyId={id} />
    </AppShell>
  );
}
