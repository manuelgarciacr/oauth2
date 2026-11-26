# AGENTS.md

## Workspace/map

- Angular 18 CLI workspace with **no default project**: pass a project name to `ng build`, `ng serve`, and `ng test`. The deliverable is `projects/ngx-oauth2-oidc`; `projects/sandbox-sta` (standalone) and `projects/sandbox-mod` (NgModule) are generated, gitignored test apps.
- Library entrypoint is `projects/ngx-oauth2-oidc/src/public-api.ts`. `src/domain` and `src/functions` are internal until re-exported there. The `ng-add` schematic registers `provideOAuth2()` in `app.config.ts` or `app.module.ts` depending on whether the target app is standalone.

## Build/verify commands

- `root package.json` and `angular.json` are the source of truth; root `README.md` is CLI boilerplate and `DEVELOPMENT.md` is a historical log with stale versions.
- Root dependency `"ngx-oauth2-oidc": "file:dist/ngx-oauth2-oidc"` and TS path both point at `dist/`, and library specs import the package name. Rebuild (`npx ng build ngx-oauth2-oidc`) before Karma tests after API changes or in a fresh checkout.
- Schematics are a second build step: `npm --prefix projects/ngx-oauth2-oidc run build` compiles `schematics/` into `dist/ngx-oauth2-oidc/schematics` and `postbuild` copies JSON assets. `npm run test:schematics` only compiles/runs those Jasmine specs; it does not run Karma.
- `npm test` / `npm run test:ci` hardcode `CHROME_BIN=/snap/bin/brave`; custom `ng test` invocations must set it too. Focus one spec with:
  `CHROME_BIN=/snap/bin/brave npx ng test ngx-oauth2-oidc --no-watch --no-progress --browsers=ChromeHeadless --include='src/lib/provide-oauth2.spec.ts'`
  (`--include` is relative to the project root.)
- License checks are `npm run test:license01`, `test:license02`, and `test:license03`. They **print offenders but exit 0**, so inspect output. Every `.ts` under `projects/*/src` or `projects/*/schematics` needs a current-year (or `YYYY-current-year`) `Copyright (c) ... Manuel García Criado` line and an `SPDX-License-Identifier: MIT` line; every `README.md` needs the MIT/LINK license line.
- There are no lint, format, pre-commit, or CI scripts/configs. Verification is build + Karma + Jasmine + the license greps.

## Gotchas

- `sandbox:*` scripts are destructive and mutating: `removeProject.sh` deletes `projects/<name>` and its `angular.json` entry, and `sandbox:link` installs the local `dist` package. Do not use them for routine verification.
- Keep `sideEffects: false` and static named exports in `public-api.ts`; the library is packaged by ng-packagr for tree-shaking.
