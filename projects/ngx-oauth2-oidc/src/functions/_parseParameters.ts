/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Parses OAuth2 parameters from string-based sources such as URL query strings
 */

import { IOAuth2CustomParameters, stringsObjectType } from "../domain";
import { isObject } from "../utils";

const numberParameters = new Set(["expires_in", "max_age"]);
const arrayParameters = new Set(["prompt", "response_type", "scope"]);

/**
 * Parses a numeric parameter value.
 * @param key Parameter name
 * @param value Raw string value
 * @param functionName Caller name used in the error cause
 * @returns Parsed number
 * @throws If the value is not a finite number
 */
const parseNumberParameter = (key: string, value: string, functionName: string): number => {
    const parsed = Number(value);

    if (!Number.isFinite(parsed))
        throw new Error(`The parameter "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        });

    return parsed
}

/**
 * Parses a space-delimited array parameter value.
 * @param value Raw string value
 * @returns Parsed string array
 */
const parseArrayParameter = (value: string): string[] =>
    value.split(/\s+/).filter(part => part.length > 0)

/**
 * Parses a JSON object parameter value.
 * @param key Parameter name
 * @param value Raw JSON string value
 * @param functionName Caller name used in the error cause
 * @returns Parsed JSON object
 * @throws If the value is not a JSON object
 */
const parseJsonObjectParameter = (
    key: string,
    value: string,
    functionName: string,
): Record<string, unknown> => {
    let parsed: unknown;

    try {
        parsed = JSON.parse(value)
    } catch {
        throw new Error(`The parameter "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        })
    }

    if (!isObject(parsed))
        throw new Error(`The parameter "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        });

    return parsed
}

/**
 * Parses an OAuth2 parameter value from its string representation.
 * @param key Parameter name
 * @param value Raw string value
 * @param functionName Caller name used in the error cause
 * @returns Parsed parameter value
 */
const parseParameterValue = (
    key: string,
    value: string,
    functionName: string,
): unknown => {
    if (numberParameters.has(key))
        return parseNumberParameter(key, value, functionName)

    if (arrayParameters.has(key))
        return parseArrayParameter(value)

    if (key === "claims")
        return parseJsonObjectParameter(key, value, functionName)

    return value
}

/**
 * Parses an OAuth2 parameters object from a string-based source object.
 * Empty string values are ignored. Known numeric, array and JSON object
 * parameters are converted to their typed values; other values are kept as strings.
 * @param source Source object with string values
 * @param functionName Caller name used in the error cause
 * @returns Parsed OAuth2 parameters object
 * @throws If the source is not an object or a parameter has an invalid value
 */
export const parseParameters = (
    source: stringsObjectType = {},
    functionName = "parseParameters",
): IOAuth2CustomParameters => {
    if (!isObject(source))
        throw new Error("The OAuth2 parameters source must be an object", {
            cause: `oauth2 ${functionName}`,
        });

    const parameters: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(source)) {
        // Ignore optional parameters without value
        if (value === "")
            continue;

        parameters[key] = parseParameterValue(key, value, functionName)
    }

    return parameters as IOAuth2CustomParameters
}
