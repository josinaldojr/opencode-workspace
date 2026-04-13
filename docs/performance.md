# Performance

Este workspace prioriza respostas mais rapidas e menor custo de contexto.

## Regras

- Agentes devem ser curtos e sem repeticao de regras globais.
- `single-agent` deve ser o padrao.
- Toda tarefa deve ter um owner unico de execucao.
- Reviewer, Test, Security e DevOps devem validar em paralelo quando possivel.
- Todo handoff deve usar o contrato compartilhado em `.opencode/docs/handoff-contract.md`.
- Use `fast` para triagem, discovery, docs e tarefas editoriais.
- Preserve `openai/gpt-5.4` para implementacao, validacao de regressao, revisao critica, seguranca e orquestracao.
- Evite dependencias locais, manifests e lockfiles em `.opencode`.
- Prefira scripts zero-dependency.
- Evite indexar ou vasculhar `node_modules`, `dist`, `build`, `.git` e `.tmp` sem necessidade.

## Checklist rapido

1. O agente esta curto?
2. O modelo esta proporcional ao risco?
3. O script roda sem instalar pacote?
4. O arquivo pode ser markdown em vez de codigo?
5. Existe owner unico de execucao?
6. O handoff usa o contrato compartilhado?
7. Ha validacao paralela em vez de fluxo serial desnecessario?
