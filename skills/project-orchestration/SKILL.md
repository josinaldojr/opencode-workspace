---
name: project-orchestration
description: Orchestrate multi-agent work with minimal handoff, short stages and explicit risk
version: 1.0.0
author: workspace
type: skill
category: orchestration
tags:
  - orchestration
  - multi-agent
  - workflow
---

# Project Orchestration

## When to use

- multi-step feature work
- bugfixes that need review and test confidence
- changes with technical or operational risk

## Default rule

- stay single-agent unless coordination clearly improves the result
- choose one execution owner
- validate in parallel when multiple validators are needed

## Recommended flow

1. `agent-product-owner` only when the request is ambiguous.
2. Choose one execution owner:
   - `agent-debugger` for unknown root cause.
   - `agent-frontend-engineer` for UI and client behavior.
   - `agent-backend-engineer` for APIs and services.
   - `agent-refactorer` for behavior-preserving internal changes.
   - `agent-developer` for general implementation.
3. Add validators only by trigger:
   - `agent-test-engineer` for behavior change or regression risk.
   - `agent-security` for sensitive or exposed surfaces.
   - `agent-devops` for build, runtime or release impact.
   - `agent-reviewer` for independent closure.
4. Run validators in parallel from the same handoff snapshot when possible.
5. Use `agent-orchestrator` only when multiple stages or disciplines need explicit coordination.

## Handoff

- Use `.opencode/docs/handoff-contract.md` for all cross-agent work.
- Keep handoffs path-based, evidence-based and short.
