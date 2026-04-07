# Spec Bridge

Guia curto para conectar `dispatcher`, `openagent` e a skill `spec-driven` sem adicionar burocracia desnecessaria.

## Objetivo

Usar spec apenas quando ela melhora performance operacional:

- reduz redescoberta
- reduz retrabalho
- estabiliza handoffs
- preserva contexto entre etapas

## Regra Principal

- `quick`: nao criar pipeline formal de spec.
- `brief`: usar a `spec-driven` em modo enxuto para criar artefato curto apenas se isso reduzir rework.
- `full`: usar fluxo completo da `spec-driven` quando o trabalho for grande, ambiguo ou de alto risco.

## Status Canonico

- `not-needed`: nao ha artefato formal de spec.
- `pending`: o modo exige spec, mas o primeiro artefato ainda nao existe.
- `created`: pelo menos um artefato em `.specs/...` ja foi criado.

## Mapeamento

- `dispatcher` decide `spec_mode` e `spec_status`.
- `openagent` executa respeitando essa profundidade.
- `scout` ajuda antes da spec quando faltam apenas paths ou unknowns locais.
- `handoff-contract` carrega `spec_mode`, `spec_status` e `spec_artifacts`.
- `task-state` persiste apenas o minimo operacional e as referencias para `.specs/...`.

## Quando escolher cada modo

### Quick

Use quando:

- a mudanca e pequena e localizada
- normalmente toca ate 3 arquivos
- nao ha nova decisao arquitetural
- o owner pode executar direto com passos atomicos inline

Saida esperada:

- sem artefato formal em `.specs/...`
- `spec_status: not-needed`

### Brief

Use quando:

- a tarefa e media e clara
- uma spec curta evita reabrir escopo
- ha mais de um handoff ou validacao importante

Saida esperada:

- `spec-driven` usada em profundidade curta
- um artefato curto em `.specs/...`
- `spec_status: pending` ate o primeiro artefato existir
- depois `spec_status: created`

### Full

Use quando:

- a feature e ampla ou multi-step
- ha ambiguidade relevante
- existe risco tecnico, operacional ou de contexto alto
- a execucao vai depender de varios handoffs ou parallelismo

Saida esperada:

- fluxo completo da `spec-driven`
- artefatos em `.specs/...`
- `spec_status: created` assim que o primeiro artefato estiver disponivel

## Sequencia Recomendada

1. `dispatcher` define `request_id`, `task_type`, `spec_mode` e `spec_status`.
2. Se `spec_mode` for `brief` ou `full`, o owner inicial ou `agent-orchestrator` cria o primeiro artefato em `.specs/...`.
3. Atualize `spec_artifacts` no handoff e no task state.
4. Agents seguintes usam esses paths como contexto de entrada, sem duplicar o conteudo da spec.

## Regras de Performance

- Nao promova `quick` para `brief` sem sinal real de retrabalho.
- Nao promova `brief` para `full` sem dependencia, ambiguidade ou risco relevante.
- Se o contexto crescer demais, referencie o artefato em `.specs/...` em vez de copiar seu conteudo.
- Em fluxo curto, prefira handoff + spec path a handoff longo.
