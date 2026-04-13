# Handoff Contract

Use este contrato em todo handoff entre agents. O objetivo e preservar contexto sem carregar transcript completo.

## Regras

- Mantenha o handoff curto e baseado em paths.
- Todos os campos do template devem existir no handoff.
- Quando algo ainda nao for conhecido, use `unknown`, `[]` ou uma frase curta equivalente.
- Nao repita contexto global do workspace.
- Se nao houver handoff, nao use este artefato.

## Relacao com Task State

- `handoff-contract` e o artefato obrigatorio de comunicacao entre agents.
- `task-state` e uma camada opcional de persistencia para pausa, retomada e fluxos multi-step.
- `task-state` nao substitui handoff.
- Quando os dois existirem, o mesmo `request_id` deve aparecer no handoff e no task record.
- Se o task state guardar referencia ao handoff, persista apenas paths curtos em `handoff_artifacts`, nunca transcript.
- Ordem recomendada: `dispatcher` define `request_id` -> handoff usa `request_id` -> `task-cli` persiste o mesmo id.

## Campos Obrigatorios

```text
request_id:
task_type:
spec_mode:
spec_status:
spec_artifacts:
goal:
scope:
out_of_scope:
acceptance_criteria:
relevant_paths:
current_state:
known_constraints:
risks:
unknowns:
decision_log:
validation_plan:
evidence:
done_definition:
```

## Minimo Esperado por Campo

- `request_id`: id curto, estavel e ja normalizado em slug lowercase para toda a cadeia.
- `task_type`: `feature`, `bugfix`, `refactor`, `review`, `security-check`, `workspace-maintenance` ou similar.
- `spec_mode`: `quick`, `brief` ou `full`.
- `spec_status`: `not-needed`, `pending`, `created` ou equivalente curto.
- `spec_artifacts`: paths em `.specs/...` quando existirem; use `[]` quando ainda nao existirem.
- `goal`: objetivo em uma frase.
- `scope`: o que esta dentro da entrega.
- `out_of_scope`: o que nao deve ser alterado.
- `acceptance_criteria`: condicoes verificaveis para concluir.
- `relevant_paths`: arquivos ou diretorios exatos do codigo, docs operacionais ou runtime tocados pelo trabalho.
- `current_state`: onde a tarefa esta agora.
- `known_constraints`: restricoes tecnicas ou operacionais.
- `risks`: riscos atuais ou superficies sensiveis.
- `unknowns`: o que ainda precisa ser confirmado.
- `decision_log`: decisoes ja tomadas para evitar reabertura de contexto.
- `validation_plan`: menor validacao que ainda entrega confianca.
- `evidence`: comandos, leituras, resultados ou observacoes que sustentam o handoff.
- `done_definition`: como o proximo agent sabe que concluiu sua parte.

## Template

```text
request_id: task-123
task_type: bugfix
spec_mode: quick
spec_status: not-needed
spec_artifacts: []
goal: Corrigir falha de login em mobile.
scope: Ajustar validacao do formulario e envio da requisicao.
out_of_scope: Nao alterar layout geral nem fluxo de cadastro.
acceptance_criteria:
- Login funciona em mobile e desktop.
- Erro de validacao aparece apenas quando aplicavel.
relevant_paths:
- apps/web/src/features/auth/login.tsx
- apps/web/src/features/auth/use-login.ts
current_state: Causa isolada e patch em progresso.
known_constraints:
- Manter padroes existentes de formulario.
- Nao adicionar dependencias.
risks:
- Possivel regressao em validacao desktop.
unknowns:
- Se o problema tambem afeta autofill em iOS.
decision_log:
- Nao mudar contrato da API.
- Reutilizar hook atual em vez de criar novo.
validation_plan:
- Teste manual em mobile width.
- Validar sucesso e erro de login.
evidence:
- Reproducao confirmada localmente.
- Arquivos acima inspecionados.
done_definition:
- Patch aplicado.
- Validacao minima executada.
- Risco residual documentado.
```

## Sequencia Para Brief ou Full

1. `dispatcher` define `spec_mode`.
2. O owner inicial ou `agent-orchestrator` cria o primeiro artefato em `.specs/...` quando necessario.
3. Antes disso, use `spec_status: pending` e `spec_artifacts: []`.
4. Depois da criacao, atualize para `spec_status: created` e inclua os paths reais em `spec_artifacts`.
5. So entao outros agents devem depender desses paths no handoff.
