---
description: Revisar se a configuracao do workspace continua leve, coerente e sem dependencias desnecessarias
---

# Validate Workspace

Verifique agentes, skills, scripts e docs com foco em clareza, baixo acoplamento e performance.

- `single-agent` continua sendo o default?
- Existe owner unico por tarefa?
- Handoffs usam o contrato compartilhado?
- O estado persistido continua minimo e sem transcript?
- Ha fluxo serial desnecessario que pode virar validacao paralela?
