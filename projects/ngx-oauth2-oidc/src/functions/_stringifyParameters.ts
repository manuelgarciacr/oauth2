/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Stringifies OAuth2 parameters into string-based values such as URL query params
 */

import { IOAuth2CustomParameters, stringsObjectType } from "../domain";
import { isObject } from "../utils";

const numberParameters = new Set(["expires_in", "max_age"]);
const arrayParameters = new Set(["prompt", "response_type", "scope"]);

/**
 * Stringifies a numeric parameter value.
 * @param key Parameter name
 * @param value Raw parameter value
 * @param functionName Caller name used in the error cause
 * @returns Stringified number
 * @throws If the value is not a finite number
 */
const stringifyNumberParameter = (key: string, value: unknown, functionName: string): string => {
    if (typeof value !== "number" || !Number.isFinite(value))
        throw new Error(`The parameter "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        });

    return String(value)
}

/**
 * Stringifies a space-delimited array parameter value.
 * @param key Parameter name
 * @param value Raw parameter value
 * @param functionName Caller name used in the error cause
 * @returns Stringified string array
 * @throws If the value is not an array of strings
 */
const stringifyArrayParameter = (key: string, value: unknown, functionName: string): string => {
    if (!Array.isArray(value) || value.some(item => typeof item !== "string"))
        throw new Error(`The parameter "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        });

    return value.join(" ")
}

/**
 * Stringifies a JSON object parameter value.
 * @param key Parameter name
 * @param value Raw parameter value
 * @param functionName Caller name used in the error cause
 * @returns Stringified JSON object
 * @throws If the value is not a JSON object
 */
const stringifyJsonObjectParameter = (key: string, value: unknown, functionName: string): string => {
    if (!isObject(value))
        throw new Error(`The parameter "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        });

    return JSON.stringify(value)
}

/**
 * Stringifies an OAuth2 parameter value to its string representation.
 * @param key Parameter name
 * @param value Raw parameter value
 * @param functionName Caller name used in the error cause
 * @returns Stringified parameter value
 */
const stringifyParameterValue = (
    key: string,
    value: unknown,
    functionName: string,
): string => {
    if (numberParameters.has(key))
        return stringifyNumberParameter(key, value, functionName)

    if (arrayParameters.has(key))
        return stringifyArrayParameter(key, value, functionName)

    if (key === "claims")
        return stringifyJsonObjectParameter(key, value, functionName)

    return String(value)
}

/**
 * Stringifies an OAuth2 parameters object into a string-based source object.
 * Undefined, null and empty string values are ignored. Known numeric, array
 * and JSON object parameters are converted to their string representations.
 * @param source Source parameters object
 * @param functionName Caller name used in the error cause
 * @returns Stringified OAuth2 parameters object
 * @throws If the source is not an object or a parameter has an invalid value
 */
export const stringifyParameters = (
    source: IOAuth2CustomParameters = {},
    functionName = "stringifyParameters",
): stringsObjectType => {
    if (!isObject(source))
        throw new Error("The OAuth2 parameters source must be an object", {
            cause: `oauth2 ${functionName}`,
        });

    const parameters: stringsObjectType = {}

    for (const [key, value] of Object.entries(source)) {
        // Ignore optional parameters without value
        if (value === undefined || value === null || value === "")
            continue;

        parameters[key] = stringifyParameterValue(key, value, functionName)
    }

    return parameters
}
