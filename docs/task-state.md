# Task State

Use `.tmp/tasks` apenas para estado minimo de tarefas multi-step, pause/resume ou multiagent nao trivial.

- O `task-cli` resolve a raiz do workspace pela localizacao do script, nao pelo diretorio atual do terminal.
- IDs sao normalizados para slug seguro antes de persistir arquivos.
- O `request_id` canonico deste workspace e sempre o slug normalizado persistido pelo `task-cli`.
- `task-state` complementa handoff; ele nao substitui o contrato de handoff.
- Quando houver handoff, o `id` do task state deve ser igual ao `request_id` do handoff.
- Quando `spec_mode` for `brief` ou `full`, use `spec_artifacts` para apontar para os artefatos em `.specs/...`.

## Objetivo

Permitir retomada rapida sem depender da memoria completa da conversa e sem salvar transcript longo.

## Quando usar

- handoff entre agents quando tambem houver necessidade real de persistencia ou retomada
- execucao em varias etapas
- pausa e retomada posterior
- coordenacao com validadores em paralelo quando houver risco de perda de contexto

## Quando nao usar

- tarefa simples resolvida em um fluxo unico
- perguntas puramente informativas
- exploracao curta sem continuidade

## Campos Persistidos

- `id`
- `request_id`
- `status`
- `owner`
- `task_type`
- `spec_mode`
- `spec_status`
- `spec_artifacts`
- `handoff_artifacts`
- `goal`
- `relevant_paths`
- `current_state`
- `next_step`
- `blockers`
- `last_decision`
- `validation_pending`
- `created_at`
- `updated_at`
- `completed_at`

## Regras

- Persistir apenas resumo operacional.
- Nao salvar transcript completo.
- Se houver handoff persistido, salvar apenas referencia curta em `handoff_artifacts`.
- Atualizar apenas em pontos de handoff ou mudanca de estado.
- Mover para `completed` ao fechar.
- Ao completar, `next_step`, `blockers` e `validation_pending` devem ser limpos.
- Use task state para continuidade; use handoff para transferencia de contexto entre agents.
- Em fluxo cross-agent curto, o normal e usar apenas handoff.
- Se houver spec formal, nao replique seu conteudo no task state; persista apenas referencias e estado operacional.
- Se `spec_mode` for `brief` ou `full`, persista `spec_status` e `spec_artifacts` para deixar claro se a spec ainda precisa ser criada ou ja existe.

## Fluxo Recomendado

1. `init` uma unica vez para garantir a estrutura.
2. `start` quando a tarefa realmente exigir continuidade.
3. `update` a cada handoff relevante.
4. `complete` ao encerrar.
5. `show` ou `list` para retomar rapidamente.

Para limpar campos durante `update`, use `--clear "paths,next-step,blockers,validation"` em vez de depender de string vazia no shell.

## Aliases do CLI

- `paths` no CLI corresponde a `relevant_paths` no arquivo persistido.
- `next-step` no CLI corresponde a `next_step` no arquivo persistido.
- `validation` no CLI corresponde a `validation_pending` no arquivo persistido.
- `id` no CLI e o mesmo valor esperado em `request_id` quando houver handoff.
- O `task-cli` popula `request_id` automaticamente com o mesmo valor de `id`.
- Para este workspace, `id` e `request_id` sao sempre iguais; `request_id` existe para alinhar task state com handoff.
- Se um `request_id` chegar fora do formato slug lowercase, o valor persistido pelo `task-cli` passa a ser a forma canonica.
- `spec-mode` no CLI corresponde a `spec_mode` no arquivo persistido.
- `spec-status` no CLI corresponde a `spec_status` no arquivo persistido.
- `spec-paths` no CLI corresponde a `spec_artifacts` no arquivo persistido.
- `handoff-paths` no CLI corresponde a `handoff_artifacts` no arquivo persistido.

## Sequencia Para Brief ou Full

1. O `dispatcher` escolhe `spec_mode`.
2. O task state pode iniciar com `spec_status: pending` e `spec_artifacts: []`.
3. Quando o primeiro artefato em `.specs/...` for criado, atualize `spec_status` para `created`.
4. Preencha `spec_artifacts` com os paths reais.
5. Nao replique o conteudo da spec no task state.

## Exemplos

```bash
node .opencode/scripts/task-cli.js start --id login-bug --owner agent-debugger --task-type bugfix --goal "Corrigir falha de login" --handoff-paths ".tmp/handoffs/login-bug.txt" --paths "apps/web/src/login.tsx,apps/web/src/auth.ts" --current-state "reproducao confirmada" --next-step "isolar causa raiz" --validation "agent-test-engineer,agent-reviewer"
```

```bash
node .opencode/scripts/task-cli.js update login-bug --owner agent-frontend-engineer --current-state "causa isolada" --next-step "aplicar patch minimo" --last-decision "manter hook atual"
```

```bash
node .opencode/scripts/task-cli.js update login-bug --clear "next-step,blockers,validation"
```

```bash
node .opencode/scripts/task-cli.js complete login-bug --current-state "patch validado" --last-decision "encerrado sem mudar contrato da API"
```
