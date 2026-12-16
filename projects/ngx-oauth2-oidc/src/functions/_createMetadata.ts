/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Validated OAuth2/OIDC discovery metadata object factory and runtime validators
 */

import { IOAuth2Metadata, valueValidatorType } from "../domain";
import { isObject } from "../utils";
import { isBoolean, isString, isStringArray, isStringRecord, isUrlType } from "./_validators";

/** Runtime validators for discovery metadata fields */
const metadataValidators = {
    acr_values_supported: isStringArray,
    authorization_details_types_supported: isStringArray,
    authorization_endpoint: isUrlType,
    authorization_response_iss_parameter_supported: isBoolean,
    backchannel_authentication_endpoint: isUrlType,
    backchannel_authentication_request_signing_alg_values_supported: isStringArray,
    backchannel_logout_session_supported: isBoolean,
    backchannel_logout_supported: isBoolean,
    backchannel_token_delivery_modes_supported: isStringArray,
    backchannel_user_code_parameter_supported: isBoolean,
    check_session_iframe: isUrlType,
    claim_types_supported: isStringArray,
    claims_locales_supported: isStringArray,
    claims_parameter_supported: isBoolean,
    claims_supported: isStringArray,
    code_challenge_methods_supported: isStringArray,
    device_authorization_endpoint: isUrlType,
    display_values_supported: isStringArray,
    dpop_signing_alg_values_supported: isStringArray,
    end_session_endpoint: isUrlType,
    frontchannel_logout_supported: isBoolean,
    grant_types_supported: isStringArray,
    id_token_encryption_alg_values_supported: isStringArray,
    id_token_encryption_enc_values_supported: isStringArray,
    id_token_signing_alg_values_supported: isStringArray,
    introspection_encryption_alg_values_supported: isStringArray,
    introspection_encryption_enc_values_supported: isStringArray,
    introspection_endpoint: isUrlType,
    introspection_endpoint_auth_methods_supported: isStringArray,
    introspection_endpoint_auth_signing_alg_values_supported: isStringArray,
    introspection_signing_alg_values_supported: isStringArray,
    issuer: isString,
    jwks_uri: isUrlType,
    mtls_endpoint_aliases: isStringRecord,
    nfv_token_encryption_alg_values_supported: isStringArray,
    nfv_token_encryption_enc_values_supported: isStringArray,
    nfv_token_signing_alg_values_supported: isStringArray,
    op_policy_uri: isUrlType,
    op_tos_uri: isUrlType,
    pushed_authorization_request_endpoint: isUrlType,
    registration_endpoint: isUrlType,
    request_object_encryption_alg_values_supported: isStringArray,
    request_object_encryption_enc_values_supported: isStringArray,
    request_object_signing_alg_values_supported: isStringArray,
    request_parameter_supported: isBoolean,
    request_uri_parameter_supported: isBoolean,
    require_pushed_authorization_requests: isBoolean,
    require_request_uri_registration: isBoolean,
    require_signed_request_object: isBoolean,
    response_modes_supported: isStringArray,
    response_types_supported: isStringArray,
    revocation_endpoint: isUrlType,
    revocation_endpoint_auth_methods_supported: isStringArray,
    revocation_endpoint_auth_signing_alg_values_supported: isStringArray,
    scopes_supported: isStringArray,
    service_documentation: isUrlType,
    signed_metadata: isString,
    subject_types_supported: isStringArray,
    tls_client_certificate_bound_access_tokens: isBoolean,
    token_endpoint: isUrlType,
    token_endpoint_auth_methods_supported: isStringArray,
    token_endpoint_auth_signing_alg_values_supported: isStringArray,
    ui_locales_supported: isStringArray,
    userinfo_encryption_alg_values_supported: isStringArray,
    userinfo_encryption_enc_values_supported: isStringArray,
    userinfo_endpoint: isUrlType,
    userinfo_signing_alg_values_supported: isStringArray,
} satisfies Record<keyof IOAuth2Metadata, valueValidatorType>;

/** Checks whether a string is a known discovery metadata field */
const isMetadataField = (key: string): key is keyof IOAuth2Metadata =>
    Object.hasOwn(metadataValidators, key);

/**
 * Creates a validated OAuth2/OIDC discovery metadata object from a source object.
 * Unknown fields are kept and reported with a warning.
 * @param source Source metadata object
 * @param functionName Caller name used in the error cause
 * @returns Validated metadata
 * @throws If the source is not an object or a known field has an invalid type
 */
export const createMetadata = (
    source: Record<string, unknown> = {},
    functionName = "createMetadata",
): IOAuth2Metadata => {
    if (!isObject(source))
        throw new Error("The OAuth2 metadata source must be an object", {
            cause: `oauth2 createMetadata ${functionName}`,
        });

    const metadata: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(source)) {
        // Ignore optional fields without value
        if (value === undefined || value === null)
            continue;

        // Keep unknown metadata fields and warn about them
        if (!isMetadataField(key)) {
            console.error(`WARNING: Unexpected metadata field "${key}".`, {
                cause: `oauth2 createMetadata ${functionName}`,
            });
            metadata[key] = value

            continue
        }

        // Reject known fields that do not match the expected type
        if (!metadataValidators[key](value))
            throw new Error(`The metadata field "${key}" has an invalid type`, {
                cause: `oauth2 createMetadata ${functionName}`,
            });

        metadata[key] = value
    }

    return metadata as IOAuth2Metadata
}
