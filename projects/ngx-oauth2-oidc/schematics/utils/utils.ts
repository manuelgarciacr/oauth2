/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { Tree } from "@angular-devkit/schematics";
import { ts } from "./ts-utils";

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
    );
}
