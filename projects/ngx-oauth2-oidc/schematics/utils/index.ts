/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

export { findImportLocalName, match, ts } from "./ts-utils";
export {
    applyChangesToFile,
    findAppConfig,
    findBootstrapApplicationCall,
    findProvidersLiteral,
    getAppModulePath,
    getDecoratorMetadata,
    getMainFilePath,
    getMetadataField,
    getProjectMainFile,
    getSources,
    insertImport,
    InsertChange,
    isStandaloneApp,
    join,
    readWorkspace,
    resolveValueFromIdentifier,
    SchematicsException,
    SchematicTestRunner
} from "./ng-utils";
export type { Change, Rule, SchematicContext, Tree } from "./ng-utils"
export { getRouterModuleDeclarations, getSourceFile } from "./utils";
