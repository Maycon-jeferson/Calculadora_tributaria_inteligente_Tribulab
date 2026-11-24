import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  History,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { DashboardMetrics } from '@/components/shared/dashboard-metrics';
import { PageHeading } from '@/components/shared/page-heading';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const workspaces = [
  {
    href: '/empresas',
    title: 'Empresas',
    description: 'Cadastre e organize os dados dos seus negócios.',
    icon: Building2,
  },
  {
    href: '/calculadora',
    title: 'Calculadora',
    description: 'Acesse seus cálculos registrados e o espaço de trabalho.',
    icon: Calculator,
  },
  {
    href: '/simulador',
    title: 'Simulador',
    description: 'Consulte e organize cenários salvos neste dispositivo.',
    icon: ChartNoAxesCombined,
  },
];

export default function HomePage() {
  return (
    <AppShell activePath="/" title="Visão geral">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-[#103a31] px-6 py-8 text-white shadow-sm md:px-10 md:py-10">
        <div className="absolute -top-36 -right-16 -z-10 size-[380px] rounded-full border border-white/10" />
        <div className="absolute -top-24 -right-4 -z-10 size-[260px] rounded-full border border-white/10" />
        <div className="absolute right-0 bottom-0 -z-10 h-40 w-80 bg-gradient-to-tl from-emerald-400/15 to-transparent blur-2xl" />
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50">
            <Sparkles size={14} /> Dados sob seu controle
          </div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-[40px] md:leading-[1.15]">
            Decisões tributárias começam com clareza.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50/80 md:text-base md:leading-7">
            Organize informações e acompanhe suas análises em um só lugar. Os
            dados permanecem neste dispositivo.
          </p>
          <Link
            href="/empresas"
            className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 focus-visible:outline-none"
          >
            Cadastrar uma empresa <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <div className="mt-9">
        <PageHeading
          eyebrow="Seu espaço"
          title="Visão geral"
          description="Resumo dos registros existentes neste dispositivo."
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
        <div className="grid gap-4 md:grid-cols-3">
          {workspaces.map(({ href, title, description, icon: Icon }) => (
            <Card
              key={href}
              className="group transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <Link
                href={href}
                className="block rounded-2xl focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset"
              >
                <CardHeader>
                  <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 transition group-hover:bg-emerald-100">
                    <Icon size={19} strokeWidth={1.8} />
                  </span>
                  <CardTitle className="flex items-center justify-between text-base">
                    {title}
                    <ArrowUpRight
                      size={16}
                      className="text-slate-300 group-hover:text-emerald-800"
                    />
                  </CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
