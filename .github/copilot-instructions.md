# Repository-wide coding rule

- Avoid duplicating code or business logic. Before adding behavior, look for an existing implementation and reuse it where appropriate; extract a shared helper when the same behavior is genuinely needed in multiple places.
- Do not add abstractions solely to eliminate trivial repetition. Keep one-off logic direct and preserve existing behavior when consolidating code.
