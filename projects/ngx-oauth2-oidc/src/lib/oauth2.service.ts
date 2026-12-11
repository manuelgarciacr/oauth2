/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Injects the OAuth2 configuration token and keeps a normalized copy of the
 * configuration built by `oauth2ConfigFactory`.
 */

import { Inject, Injectable, InjectionToken } from "@angular/core";
import { IOAuth2Config, IOAuth2CustomParameters } from "../domain";
import { createParameters, oauth2ConfigFactory } from "../functions";

export const OAUTH2_CONFIG_TOKEN = new InjectionToken<IOAuth2Config>(
    "OAuth2 Config",
);

@Injectable({
    providedIn: "root",
})
export class Oauth2Service {
    private _config: IOAuth2Config = {}

    constructor(
        @Inject(OAUTH2_CONFIG_TOKEN) config: IOAuth2Config = {},
    ) {
        this.config = config
    }

    // Getter intentionally not exposed: it would return the internal object by
    // reference, so consumers could mutate the normalized config and bypass
    // validation. If it is ever enabled, return a copy instead. Note that
    // `parameters.filter` is a non-enumerable function bound to the original
    // parameters object: a plain clone loses it, and it must be rebuilt.
    //
    // get config(): IOAuth2Config {
    //     return { ...this._config }
    // }

    /**
     * Replaces the current configuration with a normalized copy.
     */
    set config(config: IOAuth2Config) {
        this._config = oauth2ConfigFactory(config)
    }

    /**
     * Merges the given parameters into the current configuration.
     * Incoming values are validated with `createParameters`. A parameter set to
     * `null` or `undefined` is removed from the current configuration.
     * @param parameters Parameters to merge into the configuration
     */
    private setParameters(parameters: IOAuth2CustomParameters): void {
        const merged = {
            ...((this._config.parameters ?? {}) as unknown as Record<string, unknown>),
        };

        // Validate names and types before mutating the current configuration.
        const validated = createParameters(parameters, "setParameters")

        for (const [key, value] of Object.entries(parameters)) {
            if (value === undefined || value === null)
                delete merged[key]
        }

        for (const [key, value] of Object.entries(
            validated as unknown as Record<string, unknown>,
        )) {
            merged[key] = value
        }

        this._config.parameters = createParameters(
            merged as unknown as IOAuth2CustomParameters,
            "setParameters",
        )
    }

    /**
     * Each endpoint uses the parameters defined within the 'parameters' section (config.parameters)
     *      that are applicable to it. Custom endpoint parameters (config.endpoint_name} can
     *      override standard parameters. Inline custom parameters (o auth2Service.endpoint(customParameters, ...) )
     *      can override the configured parameters (standard or custom). An inline parameter with a
     *      null value removes the configured parameter ( oauth2Service.endpoint({parm: null}, ...) ).
     */

    /**
     * @param customParameters
     * @param url
     * @returns
     */
    // discovery = (customParameters = <IOAuth2CustomParameters>{}, url?: string) => {
    //     return _discovery(
    //         this.http,
    //         this._config, // Parameter passed by reference and updated (config.metadata)
    //         customParameters,
    //         url
    //     );
    // };

}
