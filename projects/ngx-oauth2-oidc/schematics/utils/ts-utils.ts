/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import ts from "@schematics/angular/third_party/github.com/Microsoft/TypeScript/lib/typescript";

export { ts }


/**
 * Matches a text against a mask where `*` matches any sequence of characters.
 * @param {string} text Text to match.
 * @param {string} mask Mask to match against; `*` is the wildcard.
 * @param {boolean} caseSensitive Whether the match is case sensitive.
 * @returns {boolean} True if the text matches the mask.
 */
export const match = (
    text: string,
    mask: string,
    caseSensitive = true
): boolean => {
    if (!caseSensitive) {
        text = text.toLowerCase();
        mask = mask.toLowerCase();
    }

    const maskArray = mask.replaceAll(" ", "").split("*");
    const len = text.length;
    const lastMask = maskArray[maskArray.length - 1];
    let idx = 0;

    for (let i = 0; i < maskArray.length; i++) {
        const part = maskArray[i];
        const pos = text.indexOf(part, idx);

        if (pos < 0) return false

        // The first segment must be anchored at the start of the text.
        if (pos > idx && !i) return false

        idx = pos + part.length;
    }

    // Trailing text is only allowed when the mask ends with a wildcard.
    return idx === len || !lastMask
}

/**
 * Finds the local name of a named import from a module.
 * @param {ts.SourceFile} sourceFile File where the imports are searched.
 * @param {string} moduleName Module specifier, e.g. "ngx-oauth2-oidc".
 * @param {string} name Exported name, e.g. "provideOAuth2".
 * @returns {string | null} Local name (it may be an alias) or null if not found.
 */
export const findImportLocalName = (
    sourceFile: ts.SourceFile,
    moduleName: string,
    name: string
): string | null => {
    for (const node of sourceFile.statements) {
        // Only look for top-level imports from the given module.
        if (
            !ts.isImportDeclaration(node) ||
            !ts.isStringLiteral(node.moduleSpecifier) ||
            node.moduleSpecifier.text !== moduleName
        ) {
            continue
        }

        const bindings = node.importClause?.namedBindings;

        // Filter out imports that don't have the right shape.
        if (!bindings || !ts.isNamedImports(bindings)) {
            continue
        }

        // Look through the elements of the declaration for the specific import.
        const element = bindings.elements.find(
            element => (element.propertyName ?? element.name).text === name
        );

        // The local name is always in `name`.
        if (element) return element.name.text
    }

    return null
}
