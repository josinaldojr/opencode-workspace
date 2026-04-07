# Subagent Routing

Short guide to choose the right subagent with the lowest useful cost.

## Default Rule

- Stay `single-agent` unless there is a clear reason to coordinate multiple specialists.
- Use exactly one execution owner for code changes.
- Add validators only when a concrete trigger exists.
- Use `dispatcher` as the canonical entry point for ambiguous requests.
- Choose the shallowest useful `spec_mode`: `quick`, `brief`, then `full`.

## Discovery

- Use `scout` when file-level scope is unclear but a full routing decision is not needed yet.
- Use `dispatcher` when ambiguity affects routing, ownership, validation, handoff, or task-state decisions.

## Execution Owners

- `agent-debugger`: reproduction, diagnosis and root cause.
- `agent-frontend-engineer`: frontend implementation, state and interaction.
- `agent-backend-engineer`: API, service and integration work.
- `agent-refactorer`: safe internal restructuring.
- `agent-developer`: general implementation when no specialist is clearly a better owner.

## Scope and Design Support

- `agent-product-owner`: ambiguous requirements, acceptance criteria, prioritization.
- `agent-ux-designer`: flows, friction and task clarity.
- `agent-ui-designer`: interface, visual hierarchy, responsiveness.
- `agent-technical-writer`: docs, handoff, changelog, summaries.

## Validators

- `agent-reviewer`: risk-oriented final review.
- `agent-test-engineer`: confidence, regression and coverage.
- `agent-security`: auth, sensitive data, external input, secrets.
- `agent-devops`: build, CI, environment, observability, release.

## Use Orchestrator Only When

- More than one discipline is clearly involved.
- There is dependency between stages.
- Parallel validation will save time.
- The task is broad enough that a single owner would become a bottleneck.

## Practical rule

- If the task is simple and local, use one agent.
- If the request is ambiguous, start with `dispatcher`.
- If the ambiguity is only about relevant files or unknown paths, start with `scout`.
- If root cause is unknown but the owner is already clear, start with `agent-debugger`.
- If root cause is unknown and ownership or validation path is still unclear, start with `dispatcher`.
- If behavior changes, add `agent-test-engineer` after implementation.
- If the surface is sensitive, add `agent-security`.
- If build, runtime or release are affected, add `agent-devops`.
- If independent closure is needed, add `agent-reviewer`.

## Preferred Execution Order

1. Intake and minimal context.
2. Choose `spec_mode`.
3. Scope gate only if ambiguous.
4. Choose one execution owner.
5. Implement or isolate root cause.
6. Run needed validators in parallel from the same handoff snapshot.
7. Close with residual risk and next action.

## Handoff

- All cross-agent work should use `.opencode/docs/handoff-contract.md`.
- Do not pass full-repo context when exact paths and explicit unknowns are enough.
- Use `.opencode/command/dispatch.md` to apply this routing consistently.
- If task state is also used, keep the same `request_id` in the handoff and task record.
- If `scout` reduces path uncertainty but routing is still ambiguous, escalate to `dispatcher`.
- In short cross-agent flows, handoff is usually enough; add task state only when persistence or resume value is real.
- If `spec_mode` is `brief` or `full`, store `.specs/...` artifact paths in `spec_artifacts`, not in `relevant_paths`.
- If those artifacts are not created yet, carry `spec_status: pending` until the first `.specs/...` file exists.
