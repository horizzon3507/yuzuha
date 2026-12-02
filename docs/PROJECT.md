# O projeto Yuzuha

Yuzuha é uma biblioteca independente para criar bots do Fluxer em JavaScript e
TypeScript. Ela usa o client do Fluxer.js e acrescenta comandos, contexto,
serviços, persistência e ferramentas de teste. A licença é Apache 2.0.

## Como a documentação está organizada

- **Yuzuha:** instalação, comandos nativos, recursos, música, testes e ferramentas.
- **Funções:** linguagem opcional de scripts, eventos e referência individual dos builtins.
- **Projeto:** arquitetura, contribuição, organização do repositório, cobertura, versões e evidências.

## O que é compatibilidade

Reexportar o SDK completo não significa que cada método tenha uma função `$...`.
A [matriz de compatibilidade](PARITY.md) separa acesso nativo, wrappers de script
e limitações conhecidas. Os sete entrypoints públicos fazem parte do contrato;
deep imports da organização interna não têm a mesma garantia.

## Como contribuir

Prepare a biblioteca com a [organização do repositório](REPOSITORY.md) e mude
código com o [guia de contribuição](../CONTRIBUTING.md).
As camadas e o fluxo de execução estão em [arquitetura](ARCHITECTURE.md).
O [plano](PLAN.md) registra decisões e critérios de aceite.

## Como avaliar uma entrega

Consulte [validação](VALIDATION.md) para os checks executados e seus limites.
[Benchmarks](BENCHMARKS.md) descrevem a máquina, o runtime, as cargas e as
referências usadas. Testes com mocks não comprovam integração ao vivo.

O [changelog](../CHANGELOG.md) registra o histórico e a
[política de versões](../VERSIONING.md) define SemVer simples para a biblioteca.
Preparar uma versão local não publica o pacote, uma tag ou uma release.
