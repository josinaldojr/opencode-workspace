---
name: workspace-performance
description: Manter o workspace do OpenCode enxuto, rapido e sem dependencias locais desnecessarias
version: 1.0.0
author: workspace
type: skill
category: operations
tags:
  - performance
  - workspace
  - maintenance
---

# Workspace Performance

## Objetivo

Garantir que a configuracao do workspace tenha baixo custo de contexto, baixa latencia e manutencao simples.

## Checklist

1. Prompts curtos e sem duplicacao.
2. Modelos fortes apenas onde o risco justificar.
3. Scripts zero-dependency por padrao.
4. Sem `node_modules` local em `.opencode` sem necessidade concreta.
5. Docs curtas e com leitura rapida.
