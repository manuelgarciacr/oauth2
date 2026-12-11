/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Injects the OAuth2 configuration token and keeps a normalized copy of the
 * configuration built by `oauth2ConfigFactory`.
 */

import { Inject, Injectable, InjectionToken, inject } from "@angular/core";
import { IOAuth2Config, IOAuth2CustomParameters } from "../domain";
//import { createParameters, discovery, oauth2ConfigFactory } from "../functions";
import { createMetadata, createParameters, oauth2ConfigFactory } from "../functions";
import { HttpClient } from "@angular/common/http";

export const OAUTH2_CONFIG_TOKEN = new InjectionToken<IOAuth2Config>(
    "OAuth2 Config",
);

@Injectable({
    providedIn: "root",
})
export class Oauth2Service {
    private _config: IOAuth2Config = {}
    private readonly httpClient = inject(HttpClient);

    constructor(
        @Inject(OAUTH2_CONFIG_TOKEN) config: IOAuth2Config = {},
    ) {
        this.config = config
    }

    /**
     * Current normalized configuration.
     */
    private get config(): IOAuth2Config {
        return this._config
    }

    /**
     * Replaces the current configuration with a normalized copy.
     */
    private set config(config: IOAuth2Config) {
        this._config = oauth2ConfigFactory(config)
    }

    /**
     * Replaces the current configuration with a normalized copy.
     * @param config External configuration object
     */
    setConfig(config: IOAuth2Config = {}): void {
        this.config = config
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
     * Merges the given metadata into the current configuration.
     * Incoming fields are validated with `createMetadata`. A field set to
     * `null` or `undefined` is removed from the current configuration.
     * @param metadata Metadata fields to merge into the configuration
     */
    private setMetadata(metadata: Record<string, unknown>): void {
        const merged = {
            ...((this._config.metadata ?? {}) as unknown as Record<string, unknown>),
        };

        // Validate incoming fields before mutating the current configuration.
        const validated = createMetadata(metadata, "setMetadata")

        for (const [key, value] of Object.entries(metadata)) {
            if (value === undefined || value === null)
                delete merged[key]
        }

        for (const [key, value] of Object.entries(
            validated as unknown as Record<string, unknown>,
        )) {
            merged[key] = value
        }

        this._config.metadata = merged as IOAuth2Config["metadata"]
    }

    /**
     * Endpoint parameter precedence:
     * - `config.parameters` provides the base parameters applicable to each endpoint.
     * - Endpoint-specific custom parameters (`config.<endpoint>`) can override standard parameters.
     * - Inline custom parameters (`oauth2Service.endpoint(customParameters, ...)`) can override
     *   configured parameters.
     * - An inline parameter set to `null` or `undefined` removes that parameter from the
     *   current configuration.
     */

    /**
     * Fetches the provider discovery document and stores the resulting metadata
     * in the configuration.
     * @param customParameters Custom parameters merged into the configuration before the request
     * @param url Optional discovery endpoint URL override
     * @returns Discovery metadata response
     */
    // discovery = (customParameters: IOAuth2CustomParameters = {}, url?: string) => {
    //     return discovery(
    //         this.httpClient,
    //         this.config,
    //         (parameters: IOAuth2CustomParameters) => this.setParameters(parameters),
    //         customParameters,
    //         url,
    //     )
    // };

}
