import Link from 'next/link';
import {
  ArrowRight,
  History,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { DashboardMetrics } from '@/components/shared/dashboard-metrics';
import { PageHeading } from '@/components/shared/page-heading';

export default function HomePage() {
  return (
    <AppShell activePath="/" title="Visão geral">
      <div>
        <PageHeading
          eyebrow="Visão geral"
          title="Visão geral"
          description="Informações reais dos registros armazenados neste dispositivo."
        />
        <DashboardMetrics />
      </div>

      <section className="mt-10" aria-labelledby="workspace-title">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-emerald-800 uppercase">
              Navegação rápida
            </p>
            <h2
              id="workspace-title"
              className="mt-1 text-xl font-semibold tracking-tight text-slate-950"
            >
              Áreas de trabalho
            </h2>
          </div>
          <Link
            href="/historico"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-900"
          >
            Ver histórico <History size={15} />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3">
          <Link href="/empresas" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Empresas <ArrowRight size={14} className="ml-1 inline" />
          </Link>
          <Link href="/calculadora" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Calculadora <ArrowRight size={14} className="ml-1 inline" />
          </Link>
          <Link href="/simulador" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Simulador <ArrowRight size={14} className="ml-1 inline" />
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
