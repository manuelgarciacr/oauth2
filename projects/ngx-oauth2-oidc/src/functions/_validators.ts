/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Shared runtime validators for OAuth2 configuration objects
 */

import { urlType } from "../domain";

/** Runtime value validator */
export type ValueValidator = (value: unknown) => boolean;

/** Checks whether a value is a string */
export const isString = (value: unknown): value is string =>
    typeof value === "string";

/** Checks whether a value is a number */
export const isNumber = (value: unknown): value is number =>
    typeof value === "number";

/** Checks whether a value is a string containing valid JSON */
export const isJsonString = (value: unknown): value is string => {
    if (typeof value !== "string")
        return false

    try {
        JSON.parse(value)
        return true
    } catch {
        return false
    }
}

/** Checks whether a value is a boolean */
export const isBoolean = (value: unknown): value is boolean =>
    typeof value === "boolean";

/** Checks whether a value is a urlType */
export const isUrlType = (value: unknown): value is urlType =>
    typeof value === "string";

/** Builds a validator for arrays whose items match the given guard */
export const isArrayOf = <T>(guard: (value: unknown) => value is T) =>
    (value: unknown): value is T[] =>
        Array.isArray(value) && value.every(guard);

/** Builds a validator for values included in the allowed list */
export const isOneOf = <T extends string>(...values: readonly T[]) =>
    (value: unknown): value is T =>
        typeof value === "string" && values.includes(value as T);

/** Accepts any value */
export const isAny = (_value: unknown): boolean => true;
