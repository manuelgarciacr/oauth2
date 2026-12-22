/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import {
    Rule,
    SchematicContext,
    SchematicsException,
    Tree,
} from "@angular-devkit/schematics";
import {
    getDecoratorMetadata,
    getMetadataField,
    insertImport,
} from "@schematics/angular/utility/ast-utils";
import { Change, InsertChange } from "@schematics/angular/utility/change";
import {
    getAppModulePath,
    isStandaloneApp,
} from "@schematics/angular/utility/ng-ast-utils";
import { findAppConfig } from "@schematics/angular/utility/standalone/app_config";
import {
    applyChangesToFile,
    findBootstrapApplicationCall,
    findProvidersLiteral,
    getMainFilePath,
} from "@schematics/angular/utility/standalone/util";

export { SchematicsException, InsertChange };
export type { Change, Rule, SchematicContext, Tree };
export { getDecoratorMetadata, getMetadataField, insertImport };
export { getAppModulePath, isStandaloneApp };
export { findAppConfig };
export {
    applyChangesToFile,
    findBootstrapApplicationCall,
    findProvidersLiteral,
    getMainFilePath,
};
