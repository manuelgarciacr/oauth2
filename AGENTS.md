# AGENTS.md

## Workspace/map

- Angular 18 CLI workspace with **no default project**: pass a project name to `ng build`, `ng serve`, and `ng test`. The deliverable is `projects/ngx-oauth2-oidc`; `projects/sandbox-sta` (standalone) and `projects/sandbox-mod` (NgModule) are generated, gitignored test apps.
- Library entrypoint is `projects/ngx-oauth2-oidc/src/public-api.ts`. `src/domain` and `src/functions` are internal until re-exported there. The `ng-add` schematic registers `provideOAuth2()` in `app.config.ts` or `app.module.ts` depending on whether the target app is standalone.

## Git workflow

- Do not commit changes unless the user explicitly asks for it.
- When asked to commit, use a brief, English, one-line commit message.

## Naming conventions

- Domain interfaces use `I` + PascalCase (`IOAuth2Config`, `IOAuth2Options`, `IOAuth2Metadata`, `IOAuth2Parameters`); the schematic DTO is plain `Schema`. Type aliases are lower camelCase with a `Type` suffix (`urlType`, `parameterType`, `customParametersType`).
- DI tokens and constants use `UPPER_SNAKE_CASE` (`OAUTH2_CONFIG_TOKEN`); key lists derived from config objects use lower camelCase + `Names` (`optionsNames`, `metadataNames`, `configSectionsNames`, `parameterNames`).
- Library helpers/factories are lower camelCase arrow consts (`provideOAuth2`, `discovery`, `mountUrl`, `getParameters`); schematic rule factories are named functions (`ngAdd`, `ngSchematic`). Classes are PascalCase; library files are kebab-case with role suffix (`oauth2.service.ts`, `provide-oauth2.ts`), while domain models mirror their interface (`IOAuth2Options.ts`) and sit beside `types.ts`.
- OAuth/OIDC config keys keep wire-style snake_case (`discovery_endpoint`, `no_discovery`, `authorization_endpoint`); schematic schema properties are camelCase (`loginComponent`, `skipInstall`). The existing `sufix` spelling in config/helpers is part of the current API—do not silently rename it.
- `index.ts` barrels use explicit named re-exports with `type` modifiers; add new symbols there and to `public-api.ts` only when consumers need them. Karma specs are `*.spec.ts`; schematic specs are `index_spec.ts` so the Jasmine glob finds compiled `*_spec.js`.

## Code style

- `.editorconfig` sets 4 spaces, double quotes, and semicolons, but it is not enforced. Match neighboring files.
- Use `;` between consecutive statements when the previous statement does not end with `}`.
- Never write `;` immediately after `}`. A closing `}` acts as the statement terminator.
- Do not add a semicolon after the last statement in a block or at the end of the file.
- One line **if** when no **else** and only one command
- Start every new TS file with the license header (see checks below), followed by one blank line before imports.
- Parameter-heavy helpers in `src/functions` use JSDoc with `@param` / `@returns`; model sections and fields use `/** ... */`. Errors and warnings attach a `cause` like `oauth2 <functionName>`.

### Examples

```typescript
/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Brief description of the file content
 */

import React, { useState } from 'react';

interface LlibreProps {
    titol: string;
    autor: string;
    preu: number
}

export const TargetaLlibre: React.FC<LlibreProps> = ({ titol, autor, preu }) => {
    const [seleccionat, setSeleccionat] = useState(false);

    if ( error ) command;

    if ( condition ) {
        commands
    } else {
        commands
    }

    const formatPreu = (valor: number): string => {
        return new Intl.NumberFormat('ca-ES', {
            style: 'currency',
            currency: 'EUR'
        }).format(valor)
    }

    return (
        <div className="card" onClick={() => setSeleccionat(!seleccionat)}>
            <h3>{titol}</h3>
            <p>{autor}</p>
            <p className="preu">{formatPreu(preu)}</p>
        </div>
    )
}
```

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
