# TributoLab

Plataforma open source para cálculos, simulações e análise tributária brasileira. O produto será desenvolvido em português brasileiro, com valores em reais (BRL), formato numérico brasileiro e datas em DD/MM/AAAA.

## Público e princípios

- Empresários, contadores e desenvolvedores interessados em tecnologia tributária.
- A primeira versão não terá login.
- Os dados do usuário permanecerão no dispositivo, armazenados localmente.
- A integração com motores oficiais da Receita Federal é uma possibilidade futura, não parte da primeira etapa.

## Estado do projeto

A fundação do aplicativo Next.js e a persistência local com IndexedDB estão prontas. Consulte [docs/ROADMAP.md](docs/ROADMAP.md) para as etapas propostas e [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) para as decisões de arquitetura.

A pesquisa documental dos motores oficiais da RTC está registrada em [docs/OFFICIAL_ENGINES.md](docs/OFFICIAL_ENGINES.md). Adaptadores ainda não foram implementados nem validados em execução; os requisitos de runtime não estão disponíveis no ambiente desta etapa.

## Requisitos de desenvolvimento

Requisito: Node.js 26 LTS e npm. Dependências exatas são registradas no `package.json` e no lockfile.

No ambiente inspecionado em 23/11/2026, Node.js 26.13.1 e npm 11.20.0 estão instalados em `C:\Program Files\nodejs`, mas não constam no `PATH`. Git não foi encontrado.

## Desenvolvimento

Instale dependências com `npm install` e execute `npm run dev` para iniciar em `http://localhost:3000`. A rota `/empresas` permite cadastrar, listar e remover empresas armazenadas no IndexedDB deste navegador. A rota `/backup` exporta e restaura um arquivo JSON versionado, validado com Zod; a importação é transacional e rejeita conflitos sem sobrescrever dados. Para validar a versão de produção, execute `npm run build` e `npm run start`. Outros comandos: `npm run typecheck`, `npm run lint`, `npm run format:check` e `npm test`.

Rotas de interface: `/` (dashboard), `/empresas`, `/calculadora`, `/simulador`, `/historico`, `/configuracoes` e `/backup`. O dashboard exibe contagens lidas do banco local; listas sem registros mostram estados vazios. Os motores tributários e de simulação ainda não produzem cálculos.

O cadastro empresarial permite criar, editar, pesquisar por nome/CNPJ, consultar detalhes com cálculos e simulações vinculados e remover com confirmação. CNPJ é opcional; quando informado, a aplicação valida o dígito verificador numérico ou alfanumérico. O banco IndexedDB está na versão 2 e migra cadastros anteriores para o regime “Não informado”.

Se o Node instalado não estiver no `PATH`, adicione a pasta de instalação ao `PATH` da sessão antes de executar os comandos. No ambiente usado nesta etapa, isso foi necessário porque Node.js estava em `C:\Program Files\nodejs`.

## Licença

A licença open source ainda precisa ser escolhida e será documentada antes da primeira distribuição pública.
