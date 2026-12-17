/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Validated OAuth2 parameter object factory and runtime parameter validators
 */

import { IOAuth2CustomParameters, IOAuth2Parameters, valueValidatorType } from "../domain";
import { isObject } from "../utils";
import { isAny, isClaims, isNumber, isOneOf, isPrompt, isString, isStringArray, isUrlType } from "./_validators";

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
    claims: isClaims,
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
    response_type: isStringArray,
    rpt: isAny,
    rs_cnf: isAny,
    scope: isStringArray,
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
} satisfies Record<keyof Omit<IOAuth2Parameters, "filter">, valueValidatorType>;

export const parametersKeys = Object.keys(parameterValidators) as
    (keyof Omit<IOAuth2Parameters, "filter">)[];

/** Checks whether a string is an OAuth2 parameter name. "filter" method is not a parameter */
const isParameterKey = (key: string): key is keyof Omit<IOAuth2Parameters, "filter"> =>
    Object.hasOwn(parameterValidators, key);

/**
 * Validates the source properties and copies the valid OAuth2 parameters.
 * Undefined and null values are ignored.
 * @param source Source parameters object
 * @param cause Error cause
 * @returns Validated parameters
 * @throws If a property does not exist or has an invalid type
 */
const validateParameters = (
    source: IOAuth2CustomParameters,
    cause: string
): Record<string, unknown> => {
    const parameters: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(source)) {
        // Reject properties that are not defined in IOAuth2Parameters
        if (!isParameterKey(key))
            throw new Error(`The parameter "${key}" does not exist`, {
                cause,
            });

        // Ignore optional parameters without value
        if (value === undefined || value === null) continue;

        // Reject values that do not match the expected type
        if (!parameterValidators[key](value))
            throw new Error(`The parameter "${key}" has an invalid type`, {
                cause,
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
            if (key in parameters && (parameters as any)[key] !== undefined)
                (result as any)[key] = (parameters as any)[key]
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
export const createParameters = (
    source: IOAuth2CustomParameters = {},
    functionName = ""
): IOAuth2Parameters => {
    const cause = `oauth2 createParameters ${functionName}`.trim();

    if (!isObject(source))
        throw new Error("The OAuth2 parameters source must be an object", {
            cause,
        });

    const parameters = validateParameters(source, cause);

    // Attach the non-enumerable filter method to the resulting object
    Object.defineProperty(parameters, "filter", {
        value: createFilterMethod(parameters),
        enumerable: false,
        writable: false,
        configurable: false,
    });

    return parameters as Omit<IOAuth2Parameters, 'filter'> as IOAuth2Parameters
}
