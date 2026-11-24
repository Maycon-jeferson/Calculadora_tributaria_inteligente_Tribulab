import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { CompanyProfile } from '@/modules/companies/company-profile';

export const metadata: Metadata = {
  title: 'Detalhes da empresa',
};

export default async function CompanyDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell activePath="/empresas" title="Empresas">
      <PageHeading
        eyebrow="Empresas"
        title="Detalhes do cadastro"
        description="Perfil tributário e registros relacionados a esta empresa."
      />
      <CompanyProfile companyId={id} />
    </AppShell>
  );
}
