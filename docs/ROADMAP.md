# Roadmap

O trabalho é dividido em etapas sequenciais. Ao fim de cada etapa, revisar os artefatos e aguardar autorização explícita antes de avançar.

## Etapa 0 — Inspeção e planejamento

**Status: concluída.**

- Inspecionar arquivos e projetos existentes, preservando qualquer código.
- Verificar Node.js, npm e Git disponíveis.
- Recomendar versões compatíveis e registrar decisões e riscos.
- Criar documentação inicial de arquitetura e roadmap.
- Sem implementação de funcionalidades.

Resultado da inspeção em 23/11/2026: workspace vazio, sem arquivos de projeto. Node.js 26.13.1 e npm 11.20.0 estão instalados fora do `PATH`; Git não foi encontrado.

## Etapa 1 — Fundação do projeto

**Status: concluída.**

Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui, Lucide, ESLint, Prettier, layout e home funcionais, telas globais de erro e documentação de setup implementados. `npm run dev` respondeu HTTP 200 e `npm run build` concluiu com sucesso.

## Etapa 2 — Persistência local

**Status: concluída.**

Implementados Dexie/IndexedDB versão 1, contratos e implementações dos quatro repositórios, testes unitários e fluxo de empresas com cadastro/listagem/remoção no navegador. Os testes usam `fake-indexeddb` e confirmam CRUD e recuperação de registro após fechar/reabrir a conexão. Typecheck, lint, formatação, testes e build passaram. A rota `/empresas` respondeu HTTP 200. A confirmação manual preenchendo o formulário em uma janela real e recarregando-a ficou impedida pela proteção do Computer Use, que não identificou com segurança a URL da janela aberta.

## Etapa 3 — Backup e restauração

**Status: concluída.**

Formato JSON versão 1, validação Zod, exportação e importação transacional implementados. Testes cobrem exportar, limpar as quatro tabelas e restaurar com integridade, JSON inválido, versão incompatível, referência quebrada e conflito sem sobrescrita. Typecheck, lint, formatação, testes e build passaram.

## Etapa 4 — Primeiros fluxos de produto

**Status: concluída.**

Interface responsiva com sidebar, header e navegação para visão geral, empresas, calculadora, simulador, histórico, configurações e backup. Dashboard usa contagens reais do IndexedDB; empresas, cálculos, simulações, histórico e configurações usam tabelas e estados vazios em vez de exemplos apresentados como dados reais. Páginas de cálculo e simulação informam que os motores ainda não estão habilitados.

## Etapa 5 — Cadastro de empresas

**Status: concluída.**

Cadastro, edição, pesquisa, listagem, detalhes, validação de CNPJ numérico/alfanumérico, perfil tributário e persistência IndexedDB implementados. Schema v2 migra dados antigos; cálculos e simulações consultam os vínculos por empresa. Exclusão pede confirmação, preserva registros relacionados e os desvincula transacionalmente. Testes de CNPJ, migração e relacionamento incluídos.

## Etapa 6 — Integração com motores oficiais

**Status: pesquisa documental concluída; adaptadores pendentes de validação executável.**

READMEs, releases, dependências e contratos publicados dos motores de Regime Regular, Simples Nacional e DANFSe foram inspecionados. Os runtimes requeridos (Java 25 e Go 1.27) não estão disponíveis no ambiente; por isso, os motores e seus exemplos não foram executados e nenhum adaptador foi apresentado como validado. O arquivo oficial de exemplos do Simples consultado contém uma chamada/payload de Regime Regular, insuficiente para confirmar o contrato do Simples. Consulte [docs/OFFICIAL_ENGINES.md](OFFICIAL_ENGINES.md) para versões, contratos, limitações e o plano para validação.

SQLite permanece fora do escopo até decisão específica.

## Critério de encerramento de cada etapa

Relatar arquivos criados/modificados, comandos usados, decisões, riscos e pendências; executar testes aplicáveis e build quando o projeto suportar; corrigir falhas encontradas; e parar para aguardar autorização da próxima etapa.

## TODO: funcionalidades pendentes da interface atual

- Criar página completa de edição de cálculos.
- Criar página completa de edição de simulações.
- Implementar os motores oficiais de cálculo tributário.
- Implementar o motor completo de simulações e cenários.
- Implementar histórico completo de atividades.
- Implementar filtros e pesquisa avançada de registros.
