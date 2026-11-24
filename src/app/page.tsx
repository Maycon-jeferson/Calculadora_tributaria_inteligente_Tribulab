import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  FileSpreadsheet,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const areas = [
  {
    title: 'Empresas',
    description: 'Organize os dados e o perfil tributário de cada negócio.',
    icon: Building2,
  },
  {
    title: 'Cálculos',
    description: 'Reúna cálculos e acompanhe os resultados em um só lugar.',
    icon: Calculator,
  },
  {
    title: 'Simulações',
    description: 'Compare cenários e explore diferentes possibilidades.',
    icon: ChartNoAxesCombined,
  },
];

export default function HomePage() {
  return (
    <AppShell>
      <section className="relative isolate overflow-hidden rounded-[28px] bg-[#103a31] px-6 py-8 text-white shadow-sm md:px-10 md:py-10">
        <div className="absolute -top-36 -right-16 -z-10 size-[380px] rounded-full border border-white/10" />
        <div className="absolute -top-24 -right-4 -z-10 size-[260px] rounded-full border border-white/10" />
        <div className="absolute right-0 bottom-0 -z-10 h-40 w-80 bg-gradient-to-tl from-emerald-400/15 to-transparent blur-2xl" />
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50">
            <Sparkles size={14} /> Seu espaço de trabalho está pronto
          </div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-[40px] md:leading-[1.15]">
            Decisões tributárias começam com clareza.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50/80 md:text-base md:leading-7">
            Organize informações, explore cenários e acompanhe análises
            tributárias em um só lugar. Com transparência e controle dos seus
            dados.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/empresas"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 focus-visible:outline-none"
            >
              Cadastrar uma empresa <ArrowRight size={16} />
            </Link>
            <span className="text-xs text-emerald-50/65">
              Uma plataforma em evolução, com transparência desde o início.
            </span>
          </div>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="areas-title">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-emerald-800 uppercase">
              Plataforma
            </p>
            <h2
              id="areas-title"
              className="mt-1 text-xl font-semibold tracking-tight text-slate-950"
            >
              O que você poderá fazer
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
            <FileSpreadsheet size={14} /> Feito para a realidade brasileira
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {areas.map(({ title, description, icon: Icon }) => (
            <Card
              key={title}
              className="group transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardHeader className="pb-3">
                <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 transition group-hover:bg-emerald-100">
                  <Icon size={19} />
                </span>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                  Em breve
                </span>
                <ArrowUpRight size={16} className="text-slate-300" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section
        id="privacidade"
        className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Building2 size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold">Privacidade desde o início</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Sem conta e sem envio automático: seus dados permanecem no seu
              dispositivo.
            </p>
          </div>
        </div>
        <span className="w-fit rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-900">
          Armazenamento local
        </span>
      </section>
    </AppShell>
  );
}
