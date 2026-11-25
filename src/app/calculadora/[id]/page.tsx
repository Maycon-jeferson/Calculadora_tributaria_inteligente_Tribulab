import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { LocalCalculationProfile } from '@/modules/calculations/local-calculation-profile';

export const metadata: Metadata = {
  title: 'Detalhes do cálculo',
};

export default async function CalculationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell activePath="/calculadora" title="Calculadora">
      <PageHeading
        eyebrow="Cálculos"
        title="Detalhes do cálculo"
        description="Identificação real e dados persistidos para este registro."
      />
      <LocalCalculationProfile calculationId={id} />
    </AppShell>
  );
}
