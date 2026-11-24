import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Archive,
  ArrowUpRight,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  Command,
  LayoutDashboard,
  LockKeyhole,
} from 'lucide-react';

const futureItems = [
  { label: 'Cálculos', icon: Calculator },
  { label: 'Simulações', icon: ChartNoAxesCombined },
  { label: 'Backups', icon: Archive },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f8f6] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200/80 bg-white px-4 py-5 lg:flex">
        <Link
          href="/"
          className="mb-10 flex items-center gap-3 px-2"
          aria-label="TributoLab, início"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-800 text-white">
            <Command size={21} strokeWidth={2.2} />
          </span>
          <span>
            <span className="block text-[15px] font-bold tracking-tight">
              TributoLab
            </span>
            <span className="block text-[11px] text-slate-500">
              Inteligência tributária
            </span>
          </span>
        </Link>

        <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
          Workspace
        </p>
        <nav aria-label="Navegação principal" className="space-y-1">
          <Link
            href="/"
            className="flex h-10 items-center gap-3 rounded-xl bg-emerald-50 px-3 text-sm font-semibold text-emerald-900"
          >
            <LayoutDashboard size={17} /> Visão geral
          </Link>
          <Link
            href="/empresas"
            className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
          >
            <Building2 size={17} /> Empresas
          </Link>
          {futureItems.map(({ label, icon: Icon }) => (
            <div
              key={label}
              aria-disabled="true"
              title="Disponível em uma próxima etapa"
              className="flex h-10 cursor-not-allowed items-center justify-between rounded-xl px-3 text-sm text-slate-400"
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                {label}
              </span>
              <span className="text-[9px] font-semibold tracking-wide uppercase">
                Em breve
              </span>
            </div>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-slate-50 p-4">
          <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/80">
            <LockKeyhole size={17} />
          </div>
          <p className="text-sm font-semibold">Seus dados ficam locais</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            As informações permanecem neste dispositivo.
          </p>
          <Link
            href="#privacidade"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
          >
            Saiba mais <ArrowUpRight size={13} />
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 lg:hidden">
            <Command size={18} className="text-emerald-800" />
            <span className="font-bold text-slate-900">TributoLab</span>
          </div>
          <div className="hidden text-sm text-slate-500 lg:block">
            Workspace <span className="mx-2 text-slate-300">/</span>
            <span className="font-medium text-slate-800">Visão geral</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">
            <LockKeyhole size={13} /> Armazenamento local
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
          {children}
        </main>
        <footer className="mx-auto flex max-w-7xl items-center justify-between border-t border-slate-200/80 px-5 py-5 text-xs text-slate-500 md:px-8">
          <span>
            TributoLab <span className="mx-1">·</span> Open source
          </span>
          <span>Construído para o Brasil</span>
        </footer>
      </div>
    </div>
  );
}
