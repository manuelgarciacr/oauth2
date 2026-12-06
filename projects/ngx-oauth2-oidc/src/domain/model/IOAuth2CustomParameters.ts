/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Custom (non-standard) parameters for OAuth2 endpoints and methods.
 * Keys are arbitrary; values follow the standard `parameterType`
 * (or are absent). Merged over standard parameters, overwriting
 * any conflicting keys.
 */

import { parameterType } from "..";

export interface IOAuth2CustomParameters {
    [key: string]: parameterType | undefined
}
