/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Environment provider factory for the OAuth2 service and its configuration
 * token. It is meant for `bootstrapApplication` / `ApplicationConfig`, not for
 * component-level `providers` arrays.
 */

import { EnvironmentProviders, makeEnvironmentProviders } from "@angular/core";
import { IOAuth2ConfigInput } from "../domain";
import { OAUTH2_CONFIG_TOKEN, Oauth2Service } from "./oauth2.service";

/**
 * Registers the OAuth2 service and its configuration token as environment
 * providers.
 * @param config External configuration object
 * @returns Environment providers for the OAuth2 service
 */
export const provideOAuth2 = (
    config: IOAuth2ConfigInput = {},
): EnvironmentProviders =>
    makeEnvironmentProviders([
        Oauth2Service,
        { provide: OAUTH2_CONFIG_TOKEN, useValue: config },
    ])
