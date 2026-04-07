# Workspace Agents

This directory keeps agents lean to reduce context cost and improve delegation speed.

## Core Agents

- `agent-orchestrator`: coordinates multi-agent workflows.
- `agent-developer`: implements and refactors code.
- `agent-reviewer`: reviews risk, regression and maintainability.
- `agent-test-engineer`: defines coverage and confidence.
- `agent-security`: evaluates exploitable risk.

## Support Agents

- `agent-product-owner`: clarifies scope and acceptance criteria.
- `agent-devops`: evaluates runtime, delivery and operations.
- `agent-ux-designer`: improves flow and user experience.
- `agent-ui-designer`: improves interface and visual consistency.
- `agent-technical-writer`: organizes concise docs and handoff.

## Specialized Agents

- `agent-debugger`: diagnoses failures and root cause.
- `agent-frontend-engineer`: implements UI behavior and client-side state.
- `agent-backend-engineer`: implements APIs, services and contracts.
- `agent-refactorer`: restructures internals while preserving behavior.

## Model Mapping

- `openai/gpt-5.4`: orchestration, implementation, regression validation, review, security, debugging and deep refactors.
- `fast`: product, operations and editorial tasks.

## Performance Rules

- Keep frontmatter and instructions short.
- Do not repeat rules already covered globally.
- Delegate only when specialization or parallelism helps.
- For simple tasks, prefer one focused agent.
- Every task must have one execution owner.
- Validators should consume the same handoff snapshot in parallel when possible.
- All cross-agent work should use `.opencode/docs/handoff-contract.md`.

## Execution Model

1. Stay single-agent by default.
2. If the request is ambiguous, run `agent-product-owner` first.
3. Choose one execution owner:
   - `agent-debugger` for unknown root cause.
   - `agent-frontend-engineer` for UI, client state and interaction.
   - `agent-backend-engineer` for APIs, services and contracts.
   - `agent-refactorer` for behavior-preserving internal changes.
   - `agent-developer` for general implementation.
4. Add validators only on trigger:
   - `agent-test-engineer` for behavior change or regression risk.
   - `agent-security` for sensitive or exposed surfaces.
   - `agent-devops` for build, CI, runtime or release risk.
   - `agent-reviewer` for final independent review.
5. Use `agent-orchestrator` only for true multi-step or multi-discipline work.
