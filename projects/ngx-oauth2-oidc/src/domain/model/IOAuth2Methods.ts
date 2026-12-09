/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Per-method OAuth2/OIDC configuration: custom (non-standard) parameters for
 * each endpoint/method, plus JWT verification options for `verify_token`.
 */

import { IOAuth2CustomParameters } from "..";
import type { JWTVerifyOptions } from "jose";

// TODO: Add validators for JWTVerifyOptions
// TODO: verify_token: JWTVerifyOptions. Must be included here????
export interface IOAuth2Methods {
    authorization?: IOAuth2CustomParameters,
    discovery?: IOAuth2CustomParameters,
    refresh?: IOAuth2CustomParameters,
    revocation?: IOAuth2CustomParameters,
    token?: IOAuth2CustomParameters,
    /**
     * The parameters of the verify_token method do not depend on
     * the identity provider, so they are always the same and well
     * defined, there can be no custom parameters.
     */
    verify_token?: JWTVerifyOptions
}
