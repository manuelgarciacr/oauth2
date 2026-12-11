/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * OAuth2 configuration options interface
 */

//import { authorizationGrantType } from "..";

export interface IOAuth2Options {
    /** Config file label.
     * You may have multiple config files, for identification purposes.
     */
    tag?: string,

    /**
     * Authorizationn grant values:
     *
     *  'code': Authorization code grant. Default value.
     *  'implicit': Implicit grant,
     *  'hybrid': Code and implicit mixed grant,
     *  'free: Parameters are not modified by the configuration options (config.configuration)
     *      or by other parameters.
     *
     */
    //authorization_grant: "code" as authorizationGrantType,

    /**
     * If true, discovery document is not fetched. Default is false.
     */
    no_discovery?: boolean,

    /**
     * If true, the service will not use PKCE support. Default is false.
     */
    //no_pkce: false,

    /**
     * If true, the service will not use the oauth2 parameter "state". Default is false.
     */
    //no_state: false,

    /**
     * If true, the service will have access to the storage. Default is false.
     */
    //storage: false,

    /**
     * If true, the methods return the request parameters along with the response.
     */
    //test: false,

    /**
     * If true, the revocation endpoint includes the the token in the authorization
     *  header. This is not RFC 7009 compliant. Default is false.
     */
    revocation_bearer_header?: boolean,

    /**
     * Predefined discovery document URI.
     */
    discovery_endpoint?: string

    /**
     * Ignored if "discovery_endpoint" is defined. Sufix for the default
     *      discovery document URI.
     */
    // well_known_sufix: ".well-known/openid-configuration",

    /**
     * 'Content-Type' header value for GET/POST requests (without HREF
     *      redirection) from endpoints. Default "application/x-www-form-urlencoded".
     */
    content_type?: string,
}

export const configurationOptions = [
    'content_type', 'discovery_endpoint', 'no_discovery', 'revocation_bearer_header', 'tag'
] as const satisfies readonly (keyof IOAuth2Options)[]
