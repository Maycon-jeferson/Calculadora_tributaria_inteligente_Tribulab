import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { LocalRecordPanel } from '@/modules/shared/local-record-panel';

export const metadata: Metadata = {
  title: 'Simulador',
  description: 'Consulte as simulações salvas neste dispositivo.',
};

export default function SimulatorPage() {
  return (
    <AppShell activePath="/simulador" title="Simulador">
      <PageHeading
        eyebrow="Cenários"
        title="Simulador"
        description="Consulte cenários armazenados localmente. Não há projeções de exemplo exibidas como resultado real."
      />
      <LocalRecordPanel kind="simulations" />
    </AppShell>
  );
}
