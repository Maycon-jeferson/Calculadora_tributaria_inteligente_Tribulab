import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { LocalSimulationProfile } from '@/modules/simulations/local-simulation-profile';

export const metadata: Metadata = {
  title: 'Detalhes da simulação',
};

export default async function SimulationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell activePath="/simulador" title="Simulador">
      <PageHeading
        eyebrow="Simulações"
        title="Detalhes da simulação"
        description="Identificação real e dados persistidos para este registro."
      />
      <LocalSimulationProfile simulationId={id} />
    </AppShell>
  );
}
