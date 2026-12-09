/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Lowercases top-level object property names.
 */

/**
 * Returns a shallow copy with all top-level property names converted to lower case.
 * @param obj Source object
 * @returns New object with lower-cased keys
 */
export const toLowerCaseProperties = <T extends object>(obj: T): T => {
    return Object.fromEntries(
        Object.entries(obj as Record<string, unknown>).map(([key, value]) => [
            key.toLowerCase(),
            value,
        ])
    ) as T
}
