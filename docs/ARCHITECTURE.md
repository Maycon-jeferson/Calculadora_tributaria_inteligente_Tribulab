# Arquitetura inicial

## Objetivos e limites

O TributoLab será uma aplicação local-first, sem conta de usuário na primeira versão. Dados de empresas, cálculos, simulações e configurações ficam no dispositivo. A arquitetura deve permitir evoluir o armazenamento e conectar motores tributários futuramente, sem introduzir camadas desnecessárias agora.

## Organização proposta

```text
src/
  app/                 composição da aplicação e rotas
  components/
    ui/                componentes visuais genéricos
    layout/            estrutura de navegação e páginas
    shared/            componentes compartilhados do produto
  modules/
    companies/         fluxos e telas de empresas
    calculations/      fluxos de cálculos
    simulations/       fluxos de simulações
    backup/            importação e exportação
  core/
    domain/            entidades e regras centrais
    application/       casos de uso
    validation/        validação de entrada e dados
    repositories/      contratos independentes de persistência
  infrastructure/
    database/indexeddb/ implementação Dexie/IndexedDB
    tax-engines/       adaptadores de motores tributários
    backup/            serialização e leitura de arquivos de backup
  shared/
    types/
    utils/
  styles/
```

`public/`, `docs/` e `tests/` ficam na raiz. O Next.js App Router vive em `src/app/`; componentes compartilhados ficam em `src/components/`.

## Persistência e dependências

- IndexedDB será acessado por meio de Dexie.js, inicialmente na linha principal 4.x.
- Telas, componentes e regras de negócio não importarão nem acessarão Dexie diretamente.
- `core/repositories/` definirá contratos pequenos para `CompanyRepository`, `CalculationRepository`, `SimulationRepository` e `SettingsRepository`.
- `infrastructure/database/indexeddb/` fornecerá as implementações e a definição/versionamento do banco.
- Os casos de uso dependerão dos contratos; a composição da aplicação selecionará a implementação IndexedDB.
- O contrato não deve expor tipos ou operações específicas do Dexie. Isso deixa aberta uma implementação SQLite futura, sem implementar ou desenhar agora uma abstração multi-banco.
- Usar identificadores estáveis e operações transacionais para preservar integridade em operações compostas.

### Esquema inicial (versão 1)

| Tabela         | Chave primária | Índices                                             |
| -------------- | -------------- | --------------------------------------------------- |
| `companies`    | `id`           | `name`, `taxId`, `updatedAt`                        |
| `calculations` | `id`           | `companyId`, `type`, `referencePeriod`, `createdAt` |
| `simulations`  | `id`           | `companyId`, `name`, `updatedAt`                    |
| `settings`     | `key`          | `updatedAt`                                         |

O schema e a versão corrente estão em `src/infrastructure/database/indexeddb/database.ts`. Para alterar o schema, incrementar a versão Dexie e definir a transformação `.upgrade()` correspondente quando registros existentes precisarem ser ajustados. Não reutilizar ou editar uma versão já distribuída. Os tipos das entidades e contratos de repositório estão em `src/core/` e não dependem do IndexedDB.

`IndexedDbCompanyRepository`, `IndexedDbCalculationRepository`, `IndexedDbSimulationRepository` e `IndexedDbSettingsRepository` são as implementações concretas da versão inicial. Persistência de um registro individual usa `put`; em uma chave já existente isso atualiza o registro. Operações que envolvam mais de uma tabela devem usar transação Dexie e ser expostas por um caso de uso, não pela tela.

O fluxo inicial de empresas está em `src/modules/companies/company-workspace.tsx`. Ele carrega e grava dados somente após hidratação no cliente, com importação dinâmica do repositório para evitar acessar IndexedDB durante renderização no servidor. O cadastro da empresa cria um identificador novo e não substitui registros existentes.

### Empresas, perfil tributário e CNPJ

O schema IndexedDB versão 2 adiciona o índice `taxRegime` e migra registros existentes para `nao_informado` quando não há regime cadastrado. A busca do repositório cobre razão social e CNPJ. O perfil inicial armazena regime tributário; CNPJ permanece opcional e, quando informado, valida 14 posições numéricas ou alfanuméricas conforme o algoritmo de DV publicado pela Receita Federal/SERPRO. Cálculos e simulações consultam `companyId` pelos seus repositórios. A exclusão confirmada remove a empresa e desvincula os registros relacionados na mesma transação, preservando seus conteúdos.

Os contratos CRUD permanecem agnósticos ao banco: `get`, `list`, `put` e `delete`; Settings usa `key` como chave. Uma implementação SQLite futura poderá cumprir os mesmos contratos. Ela não está incluída nesta etapa.

## Versionamento, validação e backups

- O esquema IndexedDB será declarado com versões incrementais do Dexie. Migrações serão explícitas, pequenas e cumulativas.
- Validar dados em entradas de importação e nos limites dos repositórios. Falhas devem produzir erros legíveis e não gravar dados parcialmente.
- O formato de backup JSON terá identificador de formato, versão, data de exportação e coleções de registros.
- Importação deve validar formato, versão, estrutura e relacionamentos antes da gravação.
- A política inicial para conflitos será rejeitar a importação conflitante por padrão, sem substituir dados existentes silenciosamente. A interface poderá oferecer opções explícitas posteriormente.
- Gravar importações em transação e garantir rollback em falha, preservando o estado anterior.

Implementação atual: envelope `format: "tributolab-backup"`, `version: 1`, `exportedAt` e `data` com as quatro coleções. Zod valida o envelope, entidades, JSON armazenável, chaves duplicadas e referências às empresas. `IndexedDbBackupRepository` lê as coleções em transação consistente e restaura com uma única transação; se houver conflito de chave, referência inválida ou falha de gravação, nenhum registro do arquivo é adicionado. A interface `/backup` limita arquivos de entrada a 25 MB.

## Padrões de produto e domínio

- Interface e mensagens em português brasileiro.
- Formatar valores com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` na apresentação; manter valores numéricos em representação adequada ao domínio, sem armazenar texto formatado.
- Datas apresentadas em DD/MM/AAAA. Persistir instantes/data em formato inequívoco e separar datas civis de instantes quando o domínio exigir.
- Regras tributárias devem ter entradas, saídas e versão/fonte identificáveis. Não embutir premissas legais sem documentação; cálculos tributários exigem validação específica antes de uso operacional.

## Ferramentas e compatibilidade

- Framework web: Next.js 16 com App Router, React 19 e TypeScript strict.
- Tailwind CSS 4 através do plugin PostCSS oficial.
- shadcn/ui configurado via `components.json`, com componentes base em `src/components/ui/` e ícones Lucide.
- Node.js 26 LTS satisfaz o requisito documentado pelo Next.js (Node 20.9+).
- Dexie.js 4.x é a linha principal proposta para IndexedDB; fixar a versão compatível no `package.json`/lockfile durante a implementação.
- Usar lockfile npm versionado para instalações reproduzíveis.

O projeto possui `package-lock.json`; Node/npm disponíveis em `C:\Program Files\nodejs` foram usados adicionando essa pasta ao `PATH` apenas na sessão de verificação. Os comandos de desenvolvimento, produção, tipo, lint, formatação e teste ficam definidos no `package.json`.

## Riscos e mitigação

| Risco                                             | Mitigação inicial                                                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Limites e remoção de armazenamento pelo navegador | Exibir que os dados são locais; oferecer backups exportáveis e orientar exportação periódica.                             |
| Backup inválido ou conflito de registros          | Validar antes de gravar, transação única e conflito explícito sem sobrescrita silenciosa.                                 |
| Migração de esquema com dados antigos             | Migrações versionadas, validar compatibilidade e preservar backup antes de mudanças arriscadas.                           |
| Precisão monetária e arredondamento               | Definir política de precisão por cálculo antes de implementar regras; não confiar em valores já formatados.               |
| Mudanças legais e interpretação tributária        | Isolar motores/regras, registrar fonte e vigência, revisar com especialistas.                                             |
| Dados sensíveis no dispositivo compartilhado      | Minimizar dados coletados e documentar que IndexedDB não é criptografia; avaliar proteção adicional conforme necessidade. |
| Compatibilidade de SQLite futura                  | Manter contratos de repositório independentes, sem criar agora um framework de persistência.                              |

## Decisões pendentes

- Framework de interface e estratégia de roteamento.
- Estratégia de testes e automação de qualidade.
- Licença open source.
- Política de precisão e arredondamento por tipo de cálculo.
- Comportamento detalhado de resolução de conflitos na importação.
