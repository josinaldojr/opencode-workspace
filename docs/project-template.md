# Project Template

Template minimo para iniciar projetos e features com este workspace sem carregar contexto desnecessario.

## Estrutura Sugerida

```text
.specs/
  project/
    PROJECT.md
    ROADMAP.md
    STATE.md
  codebase/
    STACK.md
    ARCHITECTURE.md
    CONVENTIONS.md
    STRUCTURE.md
    TESTING.md
    INTEGRATIONS.md
    CONCERNS.md
  features/
    [feature-name]/
      spec.md
      context.md
      design.md
      tasks.md
```

## Uso Minimo

- `PROJECT.md`: objetivo do projeto e restricoes principais.
- `ROADMAP.md`: grandes features e prioridade.
- `STATE.md`: decisoes, blockers e continuidade.
- `spec.md`: requisitos da feature.
- `design.md`: so quando houver decisao estrutural.
- `tasks.md`: so quando houver varias etapas ou dependencias.

## Mapeamento para `spec_mode`

- `quick`: normalmente nao cria artefatos formais.
- `brief`: costuma criar apenas `spec.md` curto.
- `full`: pode criar `spec.md`, `design.md` e `tasks.md`.

## Regra de Performance

- Crie apenas o menor conjunto de arquivos que reduza retrabalho.
- Nao replique o conteudo da spec no handoff ou no task state.
- Use os paths em `.specs/...` como referencia de contexto.
