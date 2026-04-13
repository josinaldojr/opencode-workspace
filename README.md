# OpenCode Local

Configuracao local de OpenCode para um workspace orientado a agentes, com foco em baixo custo de contexto e boa resposta operacional.

## Estrutura

- `agent/core/`: agentes principais de entrada, como o dispatcher.
- `agents/`: contratos dos subagentes.
- `skills/`: skills reutilizaveis do workspace.
- `docs/`: guias curtos de roteamento e performance.
- `command/`: comandos em markdown para fluxos recorrentes.
- `scripts/`: scripts leves e sem dependencias.
- `tool/`: area reservada para tools customizadas.

## Convencoes

- Mantenha prompts curtos. Agentes longos custam mais e respondem mais devagar.
- `single-agent` e o default. Orquestre apenas quando a tarefa realmente pedir coordenacao.
- Cada tarefa deve ter um owner unico de execucao.
- Use o contrato de handoff compartilhado para preservar contexto entre agentes.
- Se houver handoff persistido em `.tmp/tasks`, grave apenas paths curtos em `handoff_artifacts`.
- Reserve `openai/gpt-5.4` para tarefas com maior custo de erro, incluindo validacao de regressao.
- Use `fast` para tarefas localizadas, procedurais ou exploratorias quando o risco de erro for baixo.
- Evite `package.json`, lockfiles e `node_modules` dentro de `.opencode` sem necessidade concreta.
- Prefira scripts nativos em Node ou PowerShell, sem bibliotecas externas.

## Leitura Rapida

- `agent/core/scout.md`
- `agent/core/openagent.md`
- `agent/core/dispatcher.md`
- `command/dispatch.md`
- `docs/project-template.md`
- `docs/spec-bridge.md`
- `docs/subagent-routing.md`
- `docs/handoff-contract.md`
- `docs/task-state.md`
- `docs/performance.md`
- `agents/README.md`

## Passo a Passo

Fluxo recomendado desde abrir o terminal ate comecar a implementar usando este workspace.

### 1. Abrir o terminal

Entre na raiz do workspace ou do projeto que contem a pasta `.opencode`.

Se voce estiver fora dessa raiz, os exemplos com `.opencode/...`, `.specs/...` e `.tmp/...` podem falhar.

```powershell
cd C:\caminho\do\projeto
```

### 2. Iniciar o OpenCode

Rode:

```powershell
opencode
```

### 3. Fazer o primeiro pedido

No primeiro prompt, prefira um pedido que deixe claro o objetivo. Exemplos:

```text
Mapeie este projeto e me diga como devemos implementar a feature X.
```

```text
Quero implementar login social. Use o fluxo mais performatico deste workspace.
```

```text
Analise este repo e prepare a menor execucao correta para adicionar uma nova tela de configuracoes.
```

### 4. O que o workspace vai fazer

Fluxo esperado:

1. `scout` entra se ainda faltarem paths ou contexto local.
2. `dispatcher` decide:
   - `request_id`
   - `task_type`
   - `spec_mode`
   - owner unico
   - validadores necessarios
   - se precisa de handoff
   - se precisa de task state
3. `openagent` executa ou coordena o proximo passo.

### 5. Como pedir implementacao pequena

Para mudancas pequenas, voce pode pedir direto:

```text
Corrija este bug com a menor mudanca correta e valide risco de regressao.
```

Resultado esperado:

- `spec_mode: quick`
- owner unico
- possivel handoff curto para `agent-test-engineer` e `agent-reviewer`
- se o handoff for persistido, grave apenas o path em `handoff_artifacts`
- normalmente sem `.tmp/tasks`

### 6. Como pedir feature media

Para uma feature media:

```text
Implemente uma nova area de configuracoes. Se precisar, use spec curta para evitar retrabalho.
```

Resultado esperado:

- `spec_mode: brief`
- possivel uso de `scout`
- spec curta em `.specs/...` se isso realmente reduzir retrabalho
- `task-cli` se houver varias etapas ou risco de perder contexto

### 7. Como pedir projeto ou feature grande

Para projeto novo ou feature ampla:

```text
Quero iniciar este projeto com este workspace. Estruture o fluxo completo usando spec-driven quando fizer sentido.
```

Resultado esperado:

- `spec_mode: full`
- artefatos em `.specs/...`
- possivel uso de `agent-orchestrator`
- handoffs com `request_id`, `spec_status` e `spec_artifacts`
- `task-state` para continuidade
- estrutura base guiada por `docs/project-template.md`

### 8. Como retomar trabalho depois

Se a tarefa for multi-step, retome pedindo algo como:

```text
Retome o trabalho da feature billing usando o mesmo request_id e os artefatos de spec existentes.
```

O workspace deve:

- reutilizar o `request_id`
- ler o estado minimo em `.tmp/tasks`
- usar os paths em `.specs/...`
- evitar redescobrir tudo do zero

### 9. Regra pratica de pedidos

Para melhores resultados, diga sempre pelo menos 1 destas coisas:

- o objetivo
- o bug ou feature
- o contexto do projeto
- se quer rapidez ou robustez
- se quer usar spec curta ou spec completa

## Como Implementar Projetos

Exemplo pratico de uso deste workspace para implementar uma feature ou projeto pequeno sem perder contexto.

### Exemplo 1: Quick Change

Caso: corrigir um bug pequeno em um formulario.

1. Rode discovery minimo com `scout` se os arquivos ainda nao estiverem claros.
2. Passe pelo `dispatcher` e obtenha algo como:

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
2. Corrigir com patch minimo.
3. Enviar handoff curto para validacao em paralelo.
next_action: executar diretamente e fechar com validacao curta.
```

3. O `openagent` executa o fluxo direto.
4. Como ha validadores, use handoff curto so no fechamento.
5. Mesmo assim, normalmente nao precisa de `.tmp/tasks`.

### Exemplo 2: Feature Media Com Spec Breve

Caso: adicionar uma nova area de configuracoes com backend e frontend, mas sem grande ambiguidade.

1. Use `dispatcher` para classificar a demanda.
2. O resultado esperado pode ser:

```text
request_id: settings-area
task_type: feature
ambiguity: medium
spec_mode: brief
spec_status: pending
spec_artifacts: []
use_scout: yes
execution_owner: agent-developer
support_agents:
- scout
validators:
- agent-test-engineer
- agent-reviewer
use_orchestrator: no
use_handoff: yes
use_task_state: yes
execution_order:
1. Scout encontra os paths relevantes.
2. Scout entrega handoff curto para o owner.
3. Owner cria o primeiro artefato curto em `.specs/...`.
4. Validacoes rodam em paralelo.
next_action: criar spec curta e abrir task state.
```

3. Crie o primeiro artefato em `.specs/...`.
   - Aqui use a `spec-driven` em modo enxuto apenas se a spec curta realmente reduzir retrabalho.
4. Atualize `spec_status` para `created` e registre o path em `spec_artifacts`.
5. Use `task-cli` para persistir o estado minimo:

```bash
node .opencode/scripts/task-cli.js start --id settings-area --owner agent-developer --task-type feature --spec-mode brief --spec-status created --spec-paths ".specs/features/settings-area/spec.md" --handoff-paths ".tmp/handoffs/settings-area.txt" --paths "apps/web/src/settings,apps/api/src/settings" --current-state "spec curta criada" --next-step "implementar fluxo inicial" --validation "agent-test-engineer,agent-reviewer"
```

### Exemplo 3: Feature Grande Com Spec Full

Caso: iniciar um projeto novo ou uma feature ampla com varias etapas.

1. Use `dispatcher`.
2. Se `spec_mode` vier como `full`, aplique a `spec-driven`.
3. Crie artefatos em `.specs/...`, por exemplo:

```text
.specs/project/PROJECT.md
.specs/project/ROADMAP.md
.specs/project/STATE.md
.specs/features/billing/spec.md
.specs/features/billing/design.md
.specs/features/billing/tasks.md
```

4. Use `agent-orchestrator` apenas se houver dependencia entre etapas ou ganho real com paralelismo.
5. Em cada handoff:
   - mantenha o mesmo `request_id`
   - inclua `spec_mode`, `spec_status` e `spec_artifacts`
   - passe so os paths necessarios

## Regra Final

- `scout` encontra contexto.
- `dispatcher` decide profundidade e ownership.
- `openagent` executa.
- `spec-driven` entra apenas quando reduz retrabalho e melhora continuidade.
- `handoff-contract` transfere contexto.
- `task-state` persiste o minimo necessario.
