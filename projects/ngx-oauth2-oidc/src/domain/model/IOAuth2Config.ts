/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Configuration object interface. Contains all the data used by the
 * oauth2 service. It's divided into sections.
 */

import { IOAuth2Options, IOAuth2Metadata, IOAuth2Parameters } from "..";
import { IOAuth2Methods } from "./IOAuth2Methods";

export interface IOAuth2Config extends IOAuth2Methods {
    /**
     * Client configuration options (e.g. `client_id`, `client_secret`,
     * `redirect_uri`). These are the base values used by all methods.
     */
    options?: IOAuth2Options,

    /**
     * OP metadata from the discovery document.
     */
    metadata?: IOAuth2Metadata,

    /**
     * Standard OAuth2 parameters.
     */
    parameters?: IOAuth2Parameters,
}

export const configSections = [
    'options', 'metadata', 'parameters', 'authorization',
    'discovery', 'refresh', 'revocation', 'token', 'verify_token'
] as const satisfies readonly (keyof IOAuth2Config)[];
