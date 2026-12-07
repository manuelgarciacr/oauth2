/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Configuration object interface. Contains all the data used by the
 * oauth2 service. It's divided into sections
 */

import { IOAuth2Options, IOAuth2Metadata, IOAuth2Parameters } from "..";

export interface IOAuth2Config {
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
     * Standard and custom OAuth2 parameters per method.
     */
    parameters?: IOAuth2Parameters
}
