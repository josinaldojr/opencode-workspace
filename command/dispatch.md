---
description: Classificar a demanda e escolher o menor fluxo correto sem perder contexto
---

# Dispatch

Use este comando para transformar um pedido em um fluxo operacional minimo, com roteamento claro, owner unico e handoff consistente.

## Regras

- Comece com contexto minimo.
- `single-agent` e o default.
- Gere um `request_id` estavel em slug lowercase no inicio do fluxo.
- Escolha `spec_mode` como `quick`, `brief` ou `full`.
- Escolha um unico owner de execucao.
- Adicione validadores apenas por trigger.
- Use `.opencode/docs/handoff-contract.md` se houver troca entre agents.
- Use `.tmp/tasks` apenas se a tarefa for multi-step, pause/resume ou multiagent nao trivial com risco de perda de contexto.
- Use `scout` apenas quando a ambiguidade for de paths e contexto local, nao de roteamento.
- Se a ambiguidade envolver ownership, validacao, sequencia ou necessidade de handoff/task state, prefira `dispatcher` em vez de ir direto para `agent-debugger`.

## Sequencia

1. Classifique a demanda:
   - `feature`
   - `bugfix`
   - `refactor`
   - `review`
   - `security-check`
   - `workspace-maintenance`
2. Gere `request_id`.
3. Decida `spec_mode`:
   - `quick` para ajuste pequeno e localizado.
   - `brief` para tarefa media e clara quando uma spec curta reduzir retrabalho.
   - `full` para ambiguidade, alto risco ou fluxo grande.
   - `spec_status` deve ser um destes valores: `not-needed`, `pending`, `created`.
4. Decida se a demanda esta ambigua.
5. Decida se `scout` resolve a descoberta inicial.
   - Se `scout` resolver os paths mas o owner continuar ambiguo, volte para `dispatcher`.
6. Escolha o owner:
   - `agent-debugger` para causa desconhecida dentro de um dominio ja claro.
   - `agent-frontend-engineer` para UI, estado cliente e interacao.
   - `agent-backend-engineer` para API, servicos e contratos.
   - `agent-refactorer` para refactor sem mudar comportamento.
   - `agent-developer` para casos gerais.
7. Decida se precisa de `agent-orchestrator`.
8. Adicione validadores apenas se houver trigger:
   - `agent-test-engineer` para mudanca comportamental ou risco de regressao.
   - `agent-security` para auth, dados sensiveis, input externo, segredos.
   - `agent-devops` para build, CI, runtime, release ou observabilidade.
   - `agent-reviewer` para fechamento independente.
9. Se houver mais de um agent, monte handoff pelo contrato compartilhado.
10. Se `spec_mode` for `brief` ou `full`, referencie os artefatos de spec em `.specs/...`.
   - Se os artefatos ainda nao existirem, use `spec_status: pending`.
   - Quando existirem, atualize os paths reais em `.specs/...`.
11. Se houver varias etapas, inicie ou atualize estado com `task-cli` usando o mesmo `request_id`.

## Use Orchestrator Only When

- Mais de uma disciplina esta envolvida.
- Existe dependencia entre etapas.
- Validacoes paralelas reduzem latencia.
- O owner unico ficaria sobrecarregado.

## Saida Esperada

Responda com:

```text
request_id:
task_type:
ambiguity:
spec_mode:
spec_status:
spec_artifacts:
use_scout:
execution_owner:
support_agents:
validators:
use_orchestrator:
use_handoff:
use_task_state:
execution_order:
next_action:
```

## Exemplo

```text
request_id: login-bug
task_type: bugfix
ambiguity: low
spec_mode: quick
spec_status: not-needed
spec_artifacts: []
use_scout: no
execution_owner: agent-debugger
support_agents: []
validators:
- agent-test-engineer
- agent-reviewer
use_orchestrator: no
use_handoff: yes
use_task_state: no
execution_order:
1. Reproduzir e isolar causa raiz.
2. Corrigir com patch minimo no mesmo owner.
3. Enviar handoff curto para test-engineer e reviewer em paralelo.
next_action: executar diretamente e preparar handoff de validacao.
```
