import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeading } from '@/components/shared/page-heading';
import { LocalRecordPanel } from '@/modules/shared/local-record-panel';

export const metadata: Metadata = {
  title: 'Histórico',
  description: 'Histórico de cálculos e simulações locais.',
};

export default function HistoryPage() {
  return (
    <AppShell activePath="/historico" title="Histórico">
      <PageHeading
        eyebrow="Atividade"
        title="Histórico"
        description="Cálculos e simulações salvos neste dispositivo, em ordem cronológica."
      />
      <LocalRecordPanel kind="history" />
    </AppShell>
  );
}
