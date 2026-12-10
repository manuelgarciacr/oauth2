/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Validated OAuth2 parameter object factory and runtime parameter validators
 */

import { urlType, IOAuth2Parameters, IOAuth2CustomParameters } from "../domain";

/** Parameter value validator */
type ParameterValidator = (value: unknown) => boolean;

/** Checks whether a value is a string */
const isString = (value: unknown): value is string =>
    typeof value === "string";

/** Checks whether a value is a number */
const isNumber = (value: unknown): value is number =>
    typeof value === "number";

/** Checks whether a value is a urlType */
const isUrlType = (value: unknown): value is urlType =>
    typeof value === "string";

/** Builds a validator for arrays whose items match the given guard */
const isArrayOf = <T>(guard: (value: unknown) => value is T) =>
    (value: unknown): value is T[] =>
        Array.isArray(value) && value.every(guard);

/** Builds a validator for values included in the allowed list */
const isOneOf = <T extends string>(...values: readonly T[]) =>
    (value: unknown): value is T =>
        typeof value === "string" && values.includes(value as T);

/** Accepts any value */
const isAny = (_value: unknown): boolean => true;

const promptValues = ["login", "consent", "select_account"] as const;

/** Checks whether a value is a valid prompt parameter */
const isPrompt = (
    value: unknown,
): value is "none"[] | ("login" | "consent" | "select_account")[] =>
    Array.isArray(value) &&
    (
        value.every(item => item === "none") ||
        value.every(isOneOf(...promptValues))
    );

/** Runtime validators for OAuth2 parameters */
const parameterValidators = {
    access_token: isString,
    ace_client_recipientid: isAny,
    ace_profile: isAny,
    ace_server_recipientid: isAny,
    acr_values: isString,
    actor_token: isString,
    actor_token_type: isString,
    assertion: isString,
    aud: isString,
    audience: isString,
    authorization_details: isString,
    claim_token: isAny,
    claims: isString,
    claims_locales: isString,
    client_assertion: isString,
    client_assertion_type: isString,
    client_id: isString,
    client_secret: isString,
    cnf: isAny,
    code: isString,
    code_challenge: isString,
    code_challenge_method: isOneOf("S256", "plain"),
    code_verifier: isString,
    device_code: isString,
    display: isOneOf("page", "popup", "touch", "wap"),
    dpop_jkt: isString,
    error: isString,
    error_description: isString,
    error_uri: isString,
    exp: isString,
    expires_in: isNumber,
    grant_type: isString,
    iat: isString,
    id_token: isString,
    id_token_hint: isString,
    iss: isString,
    issued_token_type: isAny,
    jti: isString,
    kdcchallenge: isAny,
    login_hint: isString,
    max_age: isNumber,
    nbf: isString,
    nfv_token: isAny,
    nonce: isString,
    nonce1: isAny,
    nonce2: isAny,
    password: isString,
    pct: isAny,
    prompt: isPrompt,
    redirect_uri: isUrlType,
    refresh_token: isString,
    registration: isString,
    req_cnf: isString,
    request: isString,
    request_uri: isUrlType,
    requested_token_type: isString,
    resource: isString,
    response_mode: isOneOf("query", "fragment"),
    response_type: isArrayOf(isString),
    rpt: isAny,
    rs_cnf: isAny,
    scope: isArrayOf(isString),
    session_state: isAny,
    sign_info: isAny,
    state: isString,
    sub: isString,
    subject_token: isString,
    subject_token_type: isString,
    ticket: isAny,
    token: isString,
    token_type: isString,
    token_type_hint: isOneOf("access_token", "refresh_token", "pct"),
    ui_locales: isString,
    upgraded: isAny,
    username: isString,
    vtr: isString,
} satisfies Record<keyof Omit<IOAuth2Parameters, "filter">, ParameterValidator>;

// Previous version of parametersKeys, kept as reference:
// export const parametersKeys = ["access_token", "ace_client_recipientid", "ace_profile",
//     "ace_server_recipientid", "acr_values", "actor_token", "actor_token_type", "assertion",
//     "aud", "audience", "authorization_details", "claim_token", "claims", "claims_locales",
//     "client_assertion", "client_assertion_type", "client_id", "client_secret", "cnf", "code",
//     "code_challenge", "code_challenge_method", "code_verifier", "device_code", "display",
//     "dpop_jkt", "error", "error_description", "error_uri", "exp", "expires_in", "grant_type",
//     "iat", "id_token", "id_token_hint", "iss", "issued_token_type", "jti", "kdcchallenge",
//     "login_hint", "max_age", "nbf", "nfv_token", "nonce", "nonce1", "nonce2", "password",
//     "pct", "prompt", "redirect_uri", "refresh_token", "registration", "req_cnf", "request",
//     "request_uri", "requested_token_type", "resource", "response_mode", "response_type",
//     "rpt", "rs_cnf", "scope", "session_state", "sign_info", "state", "sub", "subject_token",
//     "subject_token_type", "ticket", "token_type", "token_type_hint", "ui_locales",
//     "upgraded", "username", "vtr"] as const satisfies readonly (keyof OAuth2Parameters)[];

export const parametersKeys = Object.keys(parameterValidators) as
    (keyof Omit<IOAuth2Parameters, "filter">)[];

/** Checks whether a string is an OAuth2 parameter name. "filter" method is not a parameter */
const isParameterKey = (key: string): key is keyof Omit<IOAuth2Parameters, "filter"> =>
    Object.hasOwn(parameterValidators, key);

/**
 * Validates the source properties and copies the valid OAuth2 parameters.
 * Undefined and null values are ignored.
 * @param source Source parameters object
 * @returns Validated parameters
 * @throws If a property does not exist or has an invalid type
 */
const validateParameters = (
    source: IOAuth2CustomParameters,
): Record<string, unknown> => {
    const parameters: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(source)) {
        // Reject properties that are not defined in IOAuth2Parameters
        if (!isParameterKey(key))
            throw new Error(`The parameter "${key}" does not exist`, {
                cause: "oauth2 createParameters",
            });

        // Ignore optional parameters without value
        if (value === undefined || value === null)
            continue;

        // Reject values that do not match the expected type
        if (!parameterValidators[key](value))
            throw new Error(`The parameter "${key}" has an invalid type`, {
                cause: "oauth2 createParameters",
            });

        parameters[key] = value
    }

    return parameters
}

/**
 * Creates the `filter` method for an OAuth2 parameters object.
 * It picks only the requested standard keys and merges the optional
 * custom parameters afterwards, overwriting any duplicate key.
 * @param parameters Validated parameters object
 * @returns Filter method bound to the given parameters
 */
const createFilterMethod = (parameters: Record<string, unknown>) =>
    function <K extends readonly (keyof IOAuth2Parameters)[]>(
        keys: K,
        customParameters?: IOAuth2CustomParameters,
    ) {
        const result = {} as Pick<IOAuth2Parameters, K[number]> &
            IOAuth2CustomParameters;

        // Copy the requested standard parameters that are present
        for (const key of keys) {
            if (key in parameters && (parameters as any)[key] !== undefined) {
                (result as any)[key] = (parameters as any)[key]
            }
        }

        // Custom parameters overwrite standard ones; undefined removes an existing key
        if (customParameters) {
            for (const key of Object.keys(customParameters)) {
                const value = customParameters[key]

                if (value === undefined) {
                    if (Object.hasOwn(result, key))
                        delete (result as Record<string, unknown>)[key]

                    continue
                }

                (result as any)[key] = value
            }
        }

        return result
    }

/**
 * Creates a validated OAuth2 parameters object from a plain source object.
 * @param source Source object
 * @returns New OAuth2 parameters object
 * @throws If the source is not an object, a property does not exist or has an invalid type
 */
export const createParameters = (source: IOAuth2CustomParameters = {}, functionName = ""): IOAuth2Parameters => {
    if (source === null || typeof source !== "object" || Array.isArray(source))
        throw new Error("The OAuth2 parameters source must be an object", {
            cause: `oauth2 ${functionName}`,
        });

    const parameters = validateParameters(source);

    // Attach the non-enumerable filter method to the resulting object
    Object.defineProperty(parameters, "filter", {
        value: createFilterMethod(parameters),
        enumerable: false,
        writable: false,
        configurable: false,
    });

    return parameters as Omit<IOAuth2Parameters, 'filter'> as IOAuth2Parameters
}
