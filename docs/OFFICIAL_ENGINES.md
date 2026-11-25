# Integração com motores oficiais da RTC

Pesquisa documental realizada em 25/11/2026. Esta nota registra o que foi possível confirmar nos repositórios publicados pela Receita Federal; ela não representa execução nem validação operacional dos motores.

## Resultado desta etapa

Não foram adicionados adaptadores executáveis. O ambiente não tem Java nem Go disponíveis, então não foi possível compilar/subir os serviços oficiais ou executar os exemplos. O contrato do Simples também não pode ser inferido do arquivo de exemplos publicado: o arquivo repete o payload e a rota do Regime Regular apesar de o README especificar outra API. Implementar clientes agora faria a aplicação tratar integração documental como integração validada.

O próximo passo é instalar os runtimes requeridos, clonar versões fixas, executar a suíte e os exemplos oficiais, capturar os contratos (incluindo OpenAPI quando disponível) e verificar CORS/segurança na arquitetura browser local-first. Só então criar adaptadores em `src/infrastructure/tax-engines/` e testes de contrato usando os resultados dos motores oficiais.

## Inventário das fontes e versões

| Motor | Repositório / release consultado | Tecnologia e dependências declaradas | Execução documentada |
| --- | --- | --- | --- |
| Regime Regular | [README](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/README.md), [releases](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/releases), [CHANGELOG](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/CHANGELOG.md). Release mais recente consultado: `1.7.2`, commit `39363aa`, publicada em 25/11/2026. | Java 25; Maven Wrapper; Spring Boot 4.1.2, SQLite, Flyway, Springdoc OpenAPI 3.2.0 / OpenAPI 3.1. | Gerar primeiro `calculadora/db/calculadora-pro.db` pelo Flyway; a API em perfil offline não inicia sem esse banco. Testes de integração também exigem banco gerado. Porta local padrão 8080. |
| Simples Nacional | [README](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/main/README.md), [releases](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/releases), [CHANGELOG](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/main/CHANGELOG.md). Release mais recente consultado: `1.0.2`, commit `f90b652`, publicada em 20/11/2026. | Java 25; Maven Wrapper; Spring Boot 4.1.2, SQLite, Flyway, Springdoc OpenAPI 3.2.0 / OpenAPI 3.1. | Requer copiar `flyway/` do repositório do Regime Regular e gerar `calculadora/db/calculadora-pro.db`; sem o arquivo, o perfil offline não inicia. Porta local padrão 8082; métricas em 9103. |
| Gerador DANFSe | [README](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse/blob/main/README.md), [releases](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse/releases), [Swagger JSON](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse/blob/main/api/swagger/swagger.json), [`go.mod`](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse/blob/main/go.mod). Release `1.0.0`, pre-release, commit `8d79e6b`, publicada em 27/10/2026. | Go 1.27; módulo `danfse-service`; Echo 5.3.1, folio 0.10.1, echo-otel 5.0.0 e dependências OpenTelemetry (ver `go.mod`). Task é opcional; Docker está documentado. | `go run ./cmd/danfse` ou `task run`; porta padrão 8080 e variável `SERVER_PORT`. Limite padrão do XML: 5 MiB, configurável até 32 MiB. |

As versões acima identificam os releases vistos durante a pesquisa. Não são versões instaladas nem testadas pelo TributoLab. Os READMEs Java documentam Maven Wrapper baixando Maven na primeira execução, com internet; ambos descrevem o banco local gerado via migrações Flyway como requisito do modo offline. [Regime Regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/README.md) · [Simples Nacional](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/main/README.md)

## Contratos documentados

### Regime Regular

O README documenta base `http://localhost:8080/api/calculadora` e `POST /observabilidade/regime-geral` (caminho completo: `/api/calculadora/observabilidade/regime-geral`), além de `POST /regime-geral`, bases unificadas, endpoints de XML e consultas de dados abertos. A interface Swagger é documentada em `/api/swagger-ui.html`. [README](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/README.md)

O arquivo oficial [`docs/exemplos.md`](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/docs/exemplos.md) apresenta entrada JSON com `id`, `versao`, `dhFatoGerador`, `municipio`, `uf` e `itens`, e demonstra saída contendo `objetos`, estados por item, `erros` e totais. O próprio exemplo registra que a rota de observabilidade pode responder HTTP 200 com itens inconsistentes; portanto, o consumidor precisa examinar `estadoItem`, e não interpretar apenas o status HTTP como sucesso tributário. Ele também explicita que `CALCULO_SIMULADO` pode ocorrer com alíquotas informadas. Este exemplo foi lido, não executado neste ambiente.

### Simples Nacional

O README documenta base `http://localhost:8082/api`; o cálculo de observabilidade é `POST /calculadora/observabilidade/simples-nacional` (completo: `/api/calculadora/observabilidade/simples-nacional`). Há rotas documentadas para erros `VSN-*`, catálogo de atividades por data, versão e status. [README](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/main/README.md)

**Pendência de contrato:** o `docs/exemplos.md` deste repositório, consultado em 25/11/2026, usa `POST http://localhost:8080/api/calculadora/observabilidade/regime-geral` e o mesmo payload/retorno de Regime Regular, com códigos `REG-*`. Isso não valida a entrada ou saída do endpoint `/simples-nacional`. Não adaptar nem encaminhar dados de Simples com base nesse exemplo. A especificação deverá ser confirmada pelo Swagger/contratos do código e por exemplo oficial executado com a release `1.0.2`.

### Gerador DANFSe

O Swagger versionado no repositório confirma `POST /api/danfse`, corpo bruto XML com `Content-Type: application/xml`, parâmetros opcionais `stc` (`0`, `1` ou `2`) e `canhoto` (boolean), resposta `200` com `application/pdf` e resposta `400` com objeto de erro. O README documenta o mesmo comando `curl`, portas e limites. [Swagger JSON](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse/blob/main/api/swagger/swagger.json) · [README](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse/blob/main/README.md)

O contrato está confirmado documentalmente, mas não foi validado em execução. O exemplo de `curl` referencia um XML local (`documento.xml`) sem publicar o arquivo de exemplo na seção consultada, portanto não foi possível repetir uma geração de PDF com uma amostra oficial.

## Ambiente de validação e limitações

Verificações locais executadas em 25/11/2026:

- `java -version`: indisponível (`java` não encontrado no PATH).
- `go version`: indisponível (`go` não encontrado no PATH).
- `docker --version`: indisponível (`docker` não encontrado no PATH).
- `git status --short`: executado; nenhuma alteração anterior estava presente antes desta documentação.

Sem Java 25, não é possível executar os dois serviços Java, criar o banco exigido, rodar a suíte oficial ou confirmar respostas reais. Sem Go 1.27, não é possível compilar/subir DANFSe, rodar testes ou produzir um PDF. Maven Wrapper também exige download na primeira execução. Não foram alegados testes dos motores, resultados oficiais, validação de CORS ou compatibilidade navegador/serviço.

Os serviços descritos são servidores HTTP locais independentes; essa API local não é um endpoint público da Receita. A aplicação é browser-first e local-first. Ainda falta confirmar configuração CORS dos dois serviços Java e do DANFSe, comportamento de origem/porta, proteção contra sites acessando serviços em localhost, e política de tratamento/armazenamento dos XMLs e respostas fiscais. Não enviar dados fiscais para serviços remotos sem decisão explícita de produto.

## Plano para concluir os adaptadores

1. Disponibilizar Java 25, Go 1.27, Git e acesso de rede para Maven/Go; fixar os commits/releases acima em um ambiente isolado.
2. Executar geração do banco e testes oficiais nos dois repositórios Java. Rodar o exemplo regular de `docs/exemplos.md`; para Simples, descobrir e validar o contrato correto no Swagger e confirmar o motivo da divergência do exemplo publicado.
3. Rodar testes do DANFSe (`go test -race -count=1 ./...`) e gerar PDF usando XML fornecido pelo repositório oficial. Confirmar MIME type, status, erros e integridade do PDF.
4. Confirmar CORS e segurança de chamadas locais a partir do TributoLab. Se o browser não puder chamar os serviços de forma segura, documentar a necessidade de um processo local intermediário antes de desenhar adaptadores.
5. Implementar clientes separados por motor em `src/infrastructure/tax-engines/`, mantendo contratos e tipos oficiais isolados, distinguindo cálculo oficial, simulado, inconsistente e falha técnica. Acrescentar testes de contrato com amostras oficiais versionadas e registrar o commit/release do motor validado.

Até cumprir esses passos, as telas não devem chamar motores, persistir saídas como cálculos oficiais ou exibir estimativas como resultados validados.
