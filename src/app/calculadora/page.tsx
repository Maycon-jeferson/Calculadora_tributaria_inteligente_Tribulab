import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { LocalRecordPanel } from '@/modules/shared/local-record-panel';

export const metadata: Metadata = {
  title: 'Calculadora',
  description: 'Consulte os cálculos salvos neste dispositivo.',
};

export default function CalculatorPage() {
  return (
    <AppShell activePath="/calculadora" title="Calculadora">
      <PageHeading
        eyebrow="Tributos"
        title="Calculadora"
        description="Consulte cálculos armazenados localmente. O motor de cálculo será disponibilizado após validação das regras tributárias."
      />
      <LocalRecordPanel kind="calculations" />
    </AppShell>
  );
}
