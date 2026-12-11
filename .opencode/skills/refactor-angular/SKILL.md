---
name: refactor-angular
description: Use when refactoring Angular/TypeScript code in this project. Reviews coherence and lexical issues in comments and JSDoc affected by the refactor, updates tests, and splits long code blocks while following repo conventions.
---

# Refactor Angular

## When to use
- When refactoring Angular/TypeScript services, functions, models, or specs.
- When renaming/moving symbols or changing existing behavior.

## Workflow

1. **Understand before changing**
   - Read the full file and its usages (`grep`/references). Identify public API (`public-api.ts`, barrels) and related specs (`*.spec.ts`).
   - Follow `AGENTS.md`: license header, `;` rules, naming, JSDoc in `src/functions` helpers, named exports.

2. **Refactor**
   - Make the smallest coherent change; do not alter public API unless explicitly requested.
   - Keep one responsibility per function/method.

3. **Comments and JSDoc (required for touched files)**
   - Review every comment (including block/header comments) that mentions identifiers, parameters, defaults, errors, side effects, or refactored behavior.
   - Fix semantic mismatches (comment no longer matches the code) and lexical/typo issues.
   - Update JSDoc so description and `@param`/`returns` match the current signature and behavior (including `null`/`undefined`, validation, thrown errors, and defaults).
   - Remove obsolete/redundant comments; do not add comments that restate the obvious.

4. **Split long blocks**
   - Extract long or mixed-responsibility blocks into clearly named functions/private methods (e.g., validation, normalization, mapping, result building).
   - If a method has multiple phases, separate them; avoid deep nesting when extraction improves readability.
   - Do not introduce hidden side effects.

5. **Tests**
   - Update specs affected by renamed symbols or behavior changes.
   - Add or adjust regression cases for the refactor (happy path, defaults, `null`/`undefined`, errors, and no-mutation when applicable).
   - Keep existing style (Jasmine/Karma; local helpers like `configOf`/casts only when the API is private).

6. **Verification**
   - `npx ng build ngx-oauth2-oidc` (before Karma; specs resolve from `dist/`).
   - `CHROME_BIN=/snap/bin/brave npx ng test ngx-oauth2-oidc --no-watch --no-progress --browsers=ChromeHeadless --include='**/<spec>.spec.ts'`
   - `npx tsc -p projects/ngx-oauth2-oidc/tsconfig.spec.json --noEmit` when useful.
   - Review `npm run test:license01`, `test:license02`, `test:license03` output (they print offenders but exit 0).

## Checklist
- [ ] No comment/JSDoc refers to old names or behavior.
- [ ] Signature and JSDoc match.
- [ ] Long mixed-responsibility blocks are split.
- [ ] Tests cover refactored behavior and regressions.
- [ ] License header and `;` rules are respected.
