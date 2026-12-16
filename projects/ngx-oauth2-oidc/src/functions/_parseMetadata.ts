/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Parses OAuth2/OIDC metadata from string-based sources
 */

import { stringsObjectType } from "../domain";
import { isObject } from "../utils";

const booleanMetadata = new Set([
    "authorization_response_iss_parameter_supported",
    "backchannel_logout_session_supported",
    "backchannel_logout_supported",
    "backchannel_user_code_parameter_supported",
    "claims_parameter_supported",
    "frontchannel_logout_supported",
    "request_parameter_supported",
    "request_uri_parameter_supported",
    "require_pushed_authorization_requests",
    "require_request_uri_registration",
    "require_signed_request_object",
    "tls_client_certificate_bound_access_tokens",
]);

const arrayMetadata = new Set([
    "acr_values_supported",
    "authorization_details_types_supported",
    "backchannel_authentication_request_signing_alg_values_supported",
    "backchannel_token_delivery_modes_supported",
    "claim_types_supported",
    "claims_locales_supported",
    "claims_supported",
    "code_challenge_methods_supported",
    "display_values_supported",
    "dpop_signing_alg_values_supported",
    "grant_types_supported",
    "id_token_encryption_alg_values_supported",
    "id_token_encryption_enc_values_supported",
    "id_token_signing_alg_values_supported",
    "introspection_encryption_alg_values_supported",
    "introspection_encryption_enc_values_supported",
    "introspection_endpoint_auth_methods_supported",
    "introspection_endpoint_auth_signing_alg_values_supported",
    "introspection_signing_alg_values_supported",
    "nfv_token_encryption_alg_values_supported",
    "nfv_token_encryption_enc_values_supported",
    "nfv_token_signing_alg_values_supported",
    "request_object_encryption_alg_values_supported",
    "request_object_encryption_enc_values_supported",
    "request_object_signing_alg_values_supported",
    "response_modes_supported",
    "response_types_supported",
    "revocation_endpoint_auth_methods_supported",
    "revocation_endpoint_auth_signing_alg_values_supported",
    "scopes_supported",
    "subject_types_supported",
    "token_endpoint_auth_methods_supported",
    "token_endpoint_auth_signing_alg_values_supported",
    "ui_locales_supported",
    "userinfo_encryption_alg_values_supported",
    "userinfo_encryption_enc_values_supported",
    "userinfo_signing_alg_values_supported",
]);

/**
 * Parses a boolean metadata value.
 * @param key Metadata field name
 * @param value Raw string value
 * @param functionName Caller name used in the error cause
 * @returns Parsed boolean
 * @throws If the value is not "true" or "false"
 */
const parseBooleanMetadata = (key: string, value: string, functionName: string): boolean => {
    const normalized = value.toLowerCase();

    if (normalized === "true")
        return true

    if (normalized === "false")
        return false

    throw new Error(`The metadata field "${key}" has an invalid type`, {
        cause: `oauth2 ${functionName}`,
    })
}

/**
 * Parses a space-delimited array metadata value.
 * @param value Raw string value
 * @returns Parsed string array
 */
const parseArrayMetadata = (value: string): string[] =>
    value.split(/\s+/).filter(part => part.length > 0)

/**
 * Parses the mtls_endpoint_aliases metadata value.
 * @param key Metadata field name
 * @param value Raw JSON string value
 * @param functionName Caller name used in the error cause
 * @returns Parsed endpoint aliases object
 * @throws If the value is not a JSON object with string values
 */
const parseMtlsEndpointAliases = (
    key: string,
    value: string,
    functionName: string,
): Record<string, string> => {
    let parsed: unknown;

    try {
        parsed = JSON.parse(value)
    } catch {
        throw new Error(`The metadata field "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        })
    }

    if (!isObject(parsed) || Object.values(parsed).some(item => typeof item !== "string"))
        throw new Error(`The metadata field "${key}" has an invalid type`, {
            cause: `oauth2 ${functionName}`,
        });

    return parsed as Record<string, string>
}

/**
 * Parses an OAuth2/OIDC metadata value from its string representation.
 * @param key Metadata field name
 * @param value Raw string value
 * @param functionName Caller name used in the error cause
 * @returns Parsed metadata value
 */
const parseMetadataValue = (
    key: string,
    value: string,
    functionName: string,
): unknown => {
    if (booleanMetadata.has(key))
        return parseBooleanMetadata(key, value, functionName)

    if (arrayMetadata.has(key))
        return parseArrayMetadata(value)

    if (key === "mtls_endpoint_aliases")
        return parseMtlsEndpointAliases(key, value, functionName)

    return value
}

/**
 * Parses an OAuth2/OIDC metadata object from a string-based source object.
 * Empty string values are ignored. Known boolean, array and object metadata
 * fields are converted to their typed values; other values are kept as strings.
 * @param source Source object with string values
 * @param functionName Caller name used in the error cause
 * @returns Parsed metadata object
 * @throws If the source is not an object or a metadata value has an invalid format
 */
export const parseMetadata = (
    source: stringsObjectType = {},
    functionName = "parseMetadata",
): Record<string, unknown> => {
    if (!isObject(source))
        throw new Error("The OAuth2 metadata source must be an object", {
            cause: `oauth2 ${functionName}`,
        });

    const metadata: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(source)) {
        // Ignore optional metadata fields without value
        if (value === "")
            continue;

        metadata[key] = parseMetadataValue(key, value, functionName)
    }

    return metadata
}
