/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

export { ts } from "./ts-utils";
export { getSourceFile } from "./utils";
export {
    InsertChange,
    SchematicsException,
    applyChangesToFile,
    findAppConfig,
    findBootstrapApplicationCall,
    findProvidersLiteral,
    getAppModulePath,
    getDecoratorMetadata,
    getMainFilePath,
    getMetadataField,
    insertImport,
    isStandaloneApp,
} from "./ng-utils";
export type { Change, Rule, SchematicContext, Tree } from "./ng-utils";
