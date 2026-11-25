import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Archive,
  ArrowUpRight,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  Command,
  History,
  LayoutDashboard,
  LockKeyhole,
  Settings2,
} from 'lucide-react';

const navigation = [
  { href: '/', label: 'Visão geral', icon: LayoutDashboard },
  { href: '/empresas', label: 'Empresas', icon: Building2 },
  { href: '/calculadora', label: 'Calculadora', icon: Calculator },
  { href: '/simulador', label: 'Simulador', icon: ChartNoAxesCombined },
  { href: '/historico', label: 'Histórico', icon: History },
  { href: '/configuracoes', label: 'Configurações', icon: Settings2 },
  { href: '/backup', label: 'Backup', icon: Archive },
];

interface AppShellProps {
  children: ReactNode;
  activePath: string;
  title: string;
}

export function AppShell({ children, activePath, title }: AppShellProps) {
  function navLinkClass(href: string, mobile = false) {
    const active = activePath === href;
    return [
      'flex shrink-0 items-center gap-2 rounded-xl text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700',
      mobile ? 'px-3 py-2' : 'h-10 px-3',
      active
        ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]',
    ].join(' ');
  }

  return (
    <div className="min-h-screen bg-[var(--app-background)] text-[var(--text-primary)]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] px-4 py-5 lg:flex">
        <Link
          href="/"
          className="mb-9 flex items-center gap-3 px-2"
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
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={navLinkClass(href)}
              aria-current={activePath === href ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={1.8} /> {label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-[var(--surface-muted)] p-4">
          <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/80">
            <LockKeyhole size={17} />
          </div>
          <p className="text-sm font-semibold">Seus dados ficam locais</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            As informações permanecem neste dispositivo.
          </p>
          <Link
            href="/backup"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
          >
            Gerenciar backup <ArrowUpRight size={13} />
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 lg:hidden">
            <Command size={18} className="text-emerald-800" />
            <span className="font-bold text-slate-900">TributoLab</span>
          </div>
          <div className="hidden text-sm text-slate-500 lg:block">
            Workspace <span className="mx-2 text-slate-300">/</span>
            <span className="font-medium text-slate-800">{title}</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">
            <LockKeyhole size={13} /> Dados locais
          </div>
        </header>

        <nav
          aria-label="Navegação principal"
          className="flex gap-1 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2 lg:hidden"
        >
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={navLinkClass(href, true)}
              aria-current={activePath === href ? 'page' : undefined}
            >
              <Icon size={16} strokeWidth={1.8} /> {label}
            </Link>
          ))}
        </nav>

        <main className="mx-auto min-h-[calc(100vh-130px)] max-w-7xl px-5 py-8 md:px-8 md:py-10">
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
