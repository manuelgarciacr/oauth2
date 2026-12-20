/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Standard OAuth2/OIDC parameter names and types, plus endpoint/method
 * parameter-name lists used to filter requests. The `filter` method picks only
 * the requested standard keys and merges in optional custom parameters (custom
 * values overwrite standard ones).
 */

import { jsonType, urlType, IOAuth2CustomParameters } from "..";

export interface IOAuth2Parameters {
    access_token?: string, // authorization response, token response	IETF	[RFC6749]
    ace_client_recipientid?: unknown, // client-rs request	IETF	[RFC9203]
    ace_profile?: unknown, // token response IETF	[RFC9200, Sections 5.8.2, 5.8.4.3]
    ace_server_recipientid?: unknown, // rs-client response	IETF	[RFC9203]
    acr_values?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    actor_token?: string, // token request	IESG	[RFC8693, Section 2.1]
    actor_token_type?: string, // token request	IESG	[RFC8693, Section 2.1]
    assertion?: string, // token request	IESG	[RFC7521]
    aud?: string, // authorization request	IETF	[RFC7519, Section 4.1.3][RFC9101]
    audience?: string, // token request	IESG	[RFC8693, Section 2.1]
    authorization_details?: string, // authorization request, token request, token response	IETF	[RFC9396]
    claim_token?: unknown, // client request, token endpoint	[Kantara_UMA_WG]	[UMA 2.0 Grant for OAuth 2.0, Section 3.3.1]
    claims?: Record<string, jsonType>, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    claims_locales?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    client_assertion?: string, // token request	IESG	[RFC7521]
    client_assertion_type?: string, // token request	IESG	[RFC7521]
    client_id?: string, // authorization request, token request	IETF	[RFC6749]
    client_secret?: string, // token request	IETF	[RFC6749]
    cnf?: unknown, // token response	IETF	[RFC9201, Section 5]
    code?: string, // authorization response, token request	IETF	[RFC6749]  The code is always empty, it should never be stored. If needed, the service gets its value as a parameter.
    code_challenge?: string, // authorization request	IESG	[RFC7636]
    code_challenge_method?: "S256" | "plain", // authorization request	IESG	[RFC7636]
    code_verifier?: string, // token request	IESG	[RFC7636]
    device_code?: string, // token request	IESG	[RFC8628, Section 3.1]
    display?: "page" | "popup" | "touch" | "wap", // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    dpop_jkt?: string, // authorization request	IETF	[RFC9449, Section 10]
    error?: string, // authorization response, token response	IETF	[RFC6749]
    error_description?: string, // authorization response, token response	IETF	[RFC6749]
    error_uri?: string, // authorization response, token response	IETF	[RFC6749]
    exp?: string, // authorization request	IETF	[RFC7519, Section 4.1.4][RFC9101]
    expires_in?: number, // authorization response, token response	IETF	[RFC6749]
    grant_type?: string, // token request	IETF	[RFC6749]
    iat?: string, // authorization request	IETF	[RFC7519, Section 4.1.6][RFC9101]
    id_token?: string, // authorization response, access token response	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    id_token_hint?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    iss?: string, // authorization request, authorization response	IETF	[RFC9207, Section 2][RFC9101][RFC7519, Section 4.1.1]
    issued_token_type?: unknown, // token response	IESG	[RFC8693, Section 2.2.1]
    jti?: string, // authorization request	IETF	[RFC7519, Section 4.1.7][RFC9101]
    kdcchallenge?: unknown, // rs-client response	IETF	[RFC-ietf-ace-key-groupcomm-18]
    login_hint?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    max_age?: number, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    nbf?: string, // authorization request	IETF	[RFC7519, Section 4.1.5][RFC9101]
    nfv_token?: unknown, // Access Token Response	[ETSI]	[ETSI GS NFV-SEC 022 V2.7.1]
    nonce?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    nonce1?: unknown, // client-rs request	IETF	[RFC9203]
    nonce2?: unknown, // rs-client response	IETF	[RFC9203]
    password?: string, // token request	IETF	[RFC6749]
    pct?: unknown, // client request, token endpoint	[Kantara_UMA_WG]	[UMA 2.0 Grant for OAuth 2.0, Section 3.3.1]
    // pct	authorization server response, token endpoint	[Kantara_UMA_WG]	[UMA 2.0 Grant for OAuth 2.0, Section 3.3.5]
    prompt?: "none"[] | ("login" | "consent" | "select_account")[], // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1] OPTIONAL. Space-delimited, case-sensitive list of ASCII string values that specifies whether the Authorization Server prompts the End-User for reauthentication and consent
    redirect_uri?: urlType, // authorization request, token request	IETF	[RFC6749]
    refresh_token?: string, // token request, token response	IETF	[RFC6749]
    registration?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    req_cnf?: string, // token request	IETF	[RFC9201, Section 5]
    request?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    request_uri?: urlType, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    requested_token_type?: string, // token request	IESG	[RFC8693, Section 2.1]
    resource?: string, // authorization request, token request	IESG	[RFC8707]
    response_mode?: "query" | "fragment", // Authorization Request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OAuth 2.0 Multiple Response Type Encoding Practices]
    response_type?: string[], // authorization request	IETF	[RFC6749]
    rpt?: unknown, // client request, token endpoint	[Kantara_UMA_WG]	[UMA 2.0 Grant for OAuth 2.0, Section 3.3.1]
    rs_cnf?: unknown, // token response	IETF	[RFC9201, Section 5]
    scope?: string[], // authorization request, authorization response, token request ???????, token response	IETF	[RFC6749]
    session_state?: unknown, // authorization response, access token response	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Session Management 1.0, Section 2]
    sign_info?: unknown, // client-rs request, rs-client response	IETF	[RFC-ietf-ace-key-groupcomm-18]
    state?: string, // authorization request, authorization response	IETF	[RFC6749]
    sub?: string, // authorization request	IETF	[RFC7519, Section 4.1.2][RFC9101]
    subject_token?: string, // token request	IESG	[RFC8693, Section 2.1]
    subject_token_type?: string, // token request	IESG	[RFC8693, Section 2.1]
    ticket?: unknown, // client request, token endpoint	[Kantara_UMA_WG]	[UMA 2.0 Grant for OAuth 2.0, Section 3.3.1]
    token?: string, // revocation request	IETF	[RFC7009, Section 2.1]
    token_type?: string, // authorization response, token response	IETF	[RFC6749]
    token_type_hint?: "access_token" | "refresh_token" | "pct", // revocation request	IETF	[RFC7009, Section 2.1]
    ui_locales?: string, // authorization request	[OpenID_Foundation_Artifact_Binding_Working_Group]	[OpenID Connect Core 1.0 incorporating errata set 1]
    upgraded?: unknown, // authorization server response, token endpoint	[Kantara_UMA_WG]	[UMA 2.0 Grant for OAuth 2.0, Section 3.3.5]
    username?: string, // token request	IETF	[RFC6749]
    vtr?: string // authorization request, token request	IESG	[RFC8485]
    filter<K extends readonly (keyof IOAuth2Parameters)[]>(
        keys: K,
        customParameters?: IOAuth2CustomParameters,
    ): Pick<IOAuth2Parameters, K[number]> & IOAuth2CustomParameters
}

/** Standard parameter names for the authorization endpoint (RFC 6749 / OpenID Connect) */
export const authorizationParameters = [
    'acr_values',
    'aud',
    'authorization_details',
    'claims',
    'claims_locales',
    'client_id',
    'code_challenge',
    'code_challenge_method',
    'display',
    'dpop_jkt',
    'exp',
    'iat',
    'id_token_hint',
    'iss',
    'jti',
    'login_hint',
    'max_age',
    'nbf',
    'nonce',
    'prompt',
    'redirect_uri',
    'registration',
    'request',
    'request_uri',
    'resource',
    'response_mode',
    'response_type',
    'scope',
    'state',
    'sub',
    'ui_locales',
    'vtr'
] as const satisfies readonly (keyof Omit<IOAuth2Parameters, "filter">)[];

/** Standard parameter names for the discovery endpoint (OpenID Connect Discovery 1.0
 * based on RFC 6749 (OAuth 2.0), RFC 7033 (WebFinger), RFC 5785 (well-known URIs) y
 * RFC 8259 (JSON).) */
export const discoveryParameters = [
] as const satisfies readonly (keyof Omit<IOAuth2Parameters, "filter">)[];

/** Standard parameter names for the revocation endpoint (RFC 7009) */
export const revocationParameters = [
    'token', 'token_type_hint'
] as const satisfies readonly (keyof Omit<IOAuth2Parameters, "filter">)[];

/** Standard parameter names for the token endpoint (RFC 6749 and extensions) */
export const tokenParameters = [
    "actor_token",
    "actor_token_type",
    "assertion",
    "audience",
    "authorization_details",
    "client_assertion",
    "client_assertion_type",
    "client_id",
    "client_secret",
    "code",
    "code_verifier",
    "device_code",
    "grant_type",
    "password",
    "redirect_uri",
    "refresh_token",
    "req_cnf",
    "requested_token_type",
    "resource",
    "subject_token",
    "subject_token_type",
    "username",
    "vtr"
] as const satisfies readonly (keyof Omit<IOAuth2Parameters, "filter">)[];

/** Standard parameter names for ID token verification */
export const verifyTokenParameters = [
    'id_token', 'client_id', 'nonce'
] as const satisfies readonly (keyof Omit<IOAuth2Parameters, "filter">)[]

