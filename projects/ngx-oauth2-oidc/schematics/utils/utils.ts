/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { Tree } from "@angular-devkit/schematics";
import { getDecoratorMetadata, getMetadataField, ts } from ".";

/**
 * Returns the RouterModule call expressions declared in the NgModule imports.
 * @param {ts.SourceFile} source Source file to inspect.
 * @returns {ts.CallExpression[]} RouterModule call expressions found.
 */
export function getRouterModuleDeclarations(
    source: ts.SourceFile
): ts.CallExpression[] {
    const metadataNodes = getDecoratorMetadata(source, "NgModule", "@angular/core");
    const declarations: ts.CallExpression[] = [];

    for (const node of metadataNodes) {
        if (!ts.isObjectLiteralExpression(node)) {
            continue
        }

        const importsProperties = getMetadataField(node, "imports");

        if (!importsProperties.length) {
            continue
        }

        const assignment = importsProperties[0];

        if (
            !ts.isPropertyAssignment(assignment) ||
            !ts.isArrayLiteralExpression(assignment.initializer)
        ) {
            continue
        }

        const declaration = assignment.initializer.elements
            .filter(ts.isCallExpression)
            .find(element => element.getText().startsWith("RouterModule"));

        if (declaration) declarations.push(declaration)
    }

    return declarations
}

/**
 * Gets a TypeScript source file at a specific path.
 * @param {Tree} tree File tree of a project.
 * @param {string} path Path to the file.
 * @returns {ts.SourceFile} Parsed source file.
 */
export function getSourceFile(tree: Tree, path: string): ts.SourceFile {
    return ts.createSourceFile(
        path,
        tree.readText(path),
        ts.ScriptTarget.Latest,
        true
    )
}
