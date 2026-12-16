/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Shared runtime validators for OAuth2 configuration objects
 */

import { jsonType, urlType } from "../domain";
import { isObject } from "../utils";

/* -------------------------------------------------------------------------- */
/* Generic validators                                                         */
/* -------------------------------------------------------------------------- */

/** Runtime value validator */
export type ValueValidator = (value: unknown) => boolean;

/** Checks whether a value is a string */
export const isString = (value: unknown): value is string =>
    typeof value === "string";

/** Checks whether a value is a number */
export const isNumber = (value: unknown): value is number =>
    typeof value === "number";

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

/** Checks whether a value is a pure JSON-compatible value */
export const isJsonValue = (value: unknown): value is jsonType => {
    if (value === null || typeof value === "boolean" || typeof value === "string")
        return true

    if (typeof value === "number")
        return Number.isFinite(value)

    if (Array.isArray(value))
        return value.every(isJsonValue)

    if (isObject(value))
        return Object.values(value).every(isJsonValue)

    return false
}

/* -------------------------------------------------------------------------- */
/* IOAuth2Parameters validators                                               */
/* -------------------------------------------------------------------------- */

const promptValues = ["login", "consent", "select_account"] as const;

/** Checks whether a value is a valid prompt parameter */
export const isPrompt = (
    value: unknown,
): value is "none"[] | ("login" | "consent" | "select_account")[] =>
    Array.isArray(value) &&
    (
        value.every(item => item === "none") ||
        value.every(isOneOf(...promptValues))
    );

/** Checks whether a value is a JSON object used by OAuth2 claims */
export const isClaims = (value: unknown): value is Record<string, jsonType> =>
    isObject(value) && Object.values(value).every(isJsonValue)

/* -------------------------------------------------------------------------- */
/* IOAuth2Metadata validators                                                 */
/* -------------------------------------------------------------------------- */

/** Validates an array of strings */
export const stringArray = isArrayOf(isString);

/** Validates an object whose values are strings */
export const isStringRecord = (value: unknown): value is Record<string, string> =>
    isObject(value) && Object.values(value).every(isString);
