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

Após autorização: definir formato versionado de backup JSON, exportação, validação e importação transacional com conflitos explícitos, sem sobrescrita silenciosa.

## Etapa 4 — Primeiros fluxos de produto

Após autorização: implementar cadastros de empresas e configurações locais, seguidos dos fluxos priorizados de cálculos e simulações, com documentação e validação em cada entrega.

## Etapa 5 — Preparação para evolução

Após autorização: revisar acessibilidade, segurança local, documentação para contribuidores e pontos de integração futura com motores oficiais. SQLite permanece fora do escopo até decisão específica.

## Critério de encerramento de cada etapa

Relatar arquivos criados/modificados, comandos usados, decisões, riscos e pendências; executar testes aplicáveis e build quando o projeto suportar; corrigir falhas encontradas; e parar para aguardar autorização da próxima etapa.
