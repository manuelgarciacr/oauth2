/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { match, ts } from ".";
import { dirname, join } from "node:path";
import {
    getProjectMainFile,
} from "@angular/cdk/schematics";
import {
    Rule,
    SchematicContext,
    SchematicsException,
    Tree,
} from "@angular-devkit/schematics";
import { ProjectDefinition } from "@angular-devkit/core/src/workspace/definitions";
import { SchematicTestRunner } from "@angular-devkit/schematics/testing";
import { readWorkspace } from "@schematics/angular/utility";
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


export { dirname, join } // node:path
export { getProjectMainFile } // @angular/cdk/schematics
export { SchematicsException } // @angular-devkit/schematics
export type { Rule, SchematicContext, Tree } // @angular-devkit/schematics
export { ProjectDefinition } // @angular-devkit/core/src/workspace/definitions
export { SchematicTestRunner } // @angular-devkit/schematics/testing
export { readWorkspace } // @schematics/angular/utility
export { getDecoratorMetadata, getMetadataField, insertImport } // @schematics/angular/utility/ast-utils
export { type Change, InsertChange } // @schematics/angular/utility/change
export { getAppModulePath, isStandaloneApp } // @schematics/angular/utility/ng-ast-utils
export { findAppConfig } // @schematics/angular/utility/standalone/app_config
export {
    applyChangesToFile,
    findBootstrapApplicationCall,
    findProvidersLiteral,
    getMainFilePath,
} // @schematics/angular/utility/standalone/util


interface FindSourcesOptions {
    path?: string;
    fileName?: string;
    caseSensitive?: boolean;
    notPath?: boolean;
}

/**
 * Resolves the source nodes of a project.
 * @param {Tree} tree File tree of the project.
 * @param {ProjectDefinition} projectWorkspace Workspace definition of the project.
 * @param {FindSourcesOptions} options Path, file name filter and result shaping.
 * @returns {ts.SourceFile[] | (string | ts.SourceFile)[]} Parsed sources, or the
 *      file path for files that cannot be parsed as TypeScript.
 */
function findSources(
    tree: Tree,
    projectWorkspace: ProjectDefinition,
    options: FindSourcesOptions & { notPath: true }
): ts.SourceFile[];
function findSources(
    tree: Tree,
    projectWorkspace: ProjectDefinition,
    options?: FindSourcesOptions & { notPath?: false }
): (string | ts.SourceFile)[];
function findSources(
    tree: Tree,
    projectWorkspace: ProjectDefinition,
    options: FindSourcesOptions = {}
): ts.SourceFile[] | (string | ts.SourceFile)[] {
    const {
        path = "",
        fileName = "",
        caseSensitive = true,
        notPath = false,
    } = options;
    const sourceFiles: (string | ts.SourceFile)[] = [];
    const projectPath =
        projectWorkspace.root + `/${path}`.replace(/\/+/g, "/");

    tree.getDir(projectPath).visit(visitor => {
        if (fileName) {
            const visitorName = visitor.split("/").pop() ?? "";

            if (!match(visitorName, fileName, caseSensitive)) return
        }

        const extension = visitor.split(".").pop() ?? "";

        if (extension === "html") {
            sourceFiles.push(visitor);

            return
        }

        try {
            sourceFiles.push(getSourceFile(tree, visitor))
        } catch {
            // Not a parseable source: keep the file path.
            sourceFiles.push(visitor)
        }
    });

    if (notPath) {
        return sourceFiles.filter(
            (source): source is ts.SourceFile => typeof source !== "string"
        )
    }

    return sourceFiles
}

type ConfigExpression =
    | ts.LiteralExpression
    | ts.ObjectLiteralExpression
    | ts.ArrayLiteralExpression;

const isConfigExpression = (node: ts.Node): node is ConfigExpression =>
    ts.isLiteralExpression(node) ||
    ts.isObjectLiteralExpression(node) ||
    ts.isArrayLiteralExpression(node);

/**
 * Finds the initializer of a top-level variable with the given name.
 * @param sourceFile File in which to search for the value.
 * @param variableName Name of the variable containing the config.
 * @returns {ConfigExpression | null} The variable initializer, or null if not found.
 */
export function findValueFromVariableName(
    sourceFile: ts.SourceFile,
    variableName: string
): ConfigExpression | null {
    for (const node of sourceFile.statements) {
        if (!ts.isVariableStatement(node)) continue

        for (const decl of node.declarationList.declarations) {
            if (!ts.isIdentifier(decl.name) || decl.name.text !== variableName) {
                continue
            }

            if (decl.initializer && isConfigExpression(decl.initializer)) {
                return decl.initializer
            }
        }
    }

    return null
}

/**
 * Gets a source file at a specific path. Files with a json/scss/sass/css
 * extension are parsed as JSON.
 * @param {Tree} tree File tree of a project.
 * @param {string} path Path to the file.
 * @returns {ts.SourceFile} Parsed source file.
 */
export function getSourceFile(tree: Tree, path: string): ts.SourceFile {
    const content = tree.readText(path);
    const extension = path.split(".").pop() ?? "";

    // TODO: scss/sass/css are not JSON; decide whether they should use the
    // TypeScript parser or be removed from this extension list.
    if (["json", "scss", "sass", "css"].includes(extension)) {
        return ts.parseJsonText(path, content)
    }

    return ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true)
}

/**
 * Gets the TypeScript sources of a project.
 * @param {Tree} tree File tree of the project.
 * @param {ProjectDefinition} projectWorkspace Workspace definition of the project.
 * @returns {ts.SourceFile[]} Parsed TypeScript sources.
 */
export const getSources = (
    tree: Tree,
    projectWorkspace: ProjectDefinition
): ts.SourceFile[] => {
    const sources = findSources(tree, projectWorkspace, {
        fileName: "*.ts",
        notPath: true,
    });

    if (sources.length) return sources

    // Retry case-insensitively when there is no exact match.
    return findSources(tree, projectWorkspace, {
        fileName: "*.ts",
        notPath: true,
        caseSensitive: false,
    })
}

interface ResolvedValue {
    filePath: string;
    node: ConfigExpression;
}

/**
 * Resolves an identifier through the relative imports of a file.
 * @param {Tree} tree File tree of the project.
 * @param {string} fileName Path of the importing file.
 * @param {ts.SourceFile} sourceFile Parsed importing file.
 * @param {ts.Identifier} identifier Identifier referring to the value.
 * @returns {ResolvedValue | null} Resolved value with its file, or null.
 */
const resolveFromRelativeImports = (
    tree: Tree,
    fileName: string,
    sourceFile: ts.SourceFile,
    identifier: ts.Identifier
): ResolvedValue | null => {
    for (const node of sourceFile.statements) {
        // Only look at relative imports. This will break if the app uses a path
        // mapping to refer to the import, but in order to resolve those, we would
        // need knowledge about the entire program.
        if (
            !ts.isImportDeclaration(node) ||
            !ts.isStringLiteralLike(node.moduleSpecifier) ||
            !node.moduleSpecifier.text.startsWith(".")
        ) {
            continue
        }

        const bindings = node.importClause?.namedBindings;

        if (!bindings || !ts.isNamedImports(bindings)) continue

        const specifier = bindings.elements.find(
            element => element.name.text === identifier.text
        );

        if (!specifier) continue

        // Look for a variable with the imported name in the file. Note that ideally we would use
        // the type checker to resolve this, but we can't because these utilities are set up to
        // operate on individual files, not the entire program.
        const filePath = join(
            dirname(fileName),
            node.moduleSpecifier.text + ".ts"
        );
        const importedSourceFile = getSourceFile(tree, filePath);
        const resolvedVariable = findValueFromVariableName(
            importedSourceFile,
            (specifier.propertyName ?? specifier.name).text
        );

        if (resolvedVariable) return { filePath, node: resolvedVariable }
    }

    return null
}

/**
 * Resolves a value from an identifier referring to it.
 * @param {Tree} tree File tree of the project.
 * @param {string} fileName Path of the identifier.
 * @param {ts.Identifier} identifier Identifier referring to the value.
 * @returns {ResolvedValue | null} Resolved value with its file, or null if not found.
 */
export const resolveValueFromIdentifier = (
    tree: Tree,
    fileName: string,
    identifier: ts.Identifier
): ResolvedValue | null => {
    const sourceFile = identifier.getSourceFile();
    const imported = resolveFromRelativeImports(
        tree,
        fileName,
        sourceFile,
        identifier
    );

    if (imported) return imported

    const variableInSameFile = findValueFromVariableName(
        sourceFile,
        identifier.text
    );

    return variableInSameFile
        ? { filePath: fileName, node: variableInSameFile }
        : null
}
