/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Injects the OAuth2 configuration token and keeps a normalized copy of the
 * configuration built by `oauth2ConfigFactory`.
 */

import { Inject, Injectable, InjectionToken, inject } from "@angular/core";
import { IOAuth2Config, IOAuth2ConfigInput, IOAuth2CustomParameters, IOAuth2Metadata, IOAuth2Parameters } from "../domain";
import { createMetadata, createParameters, discovery as requestDiscovery, oauth2ConfigFactory } from "../functions";
import { HttpClient } from "@angular/common/http";

export const OAUTH2_CONFIG_TOKEN = new InjectionToken<IOAuth2ConfigInput>(
    "OAuth2 Config",
);

@Injectable({
    providedIn: "root",
})
export class Oauth2Service {
    private _config!: IOAuth2Config;
    private readonly httpClient = inject(HttpClient);

    constructor(
        @Inject(OAUTH2_CONFIG_TOKEN) config: IOAuth2ConfigInput = {},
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
    private set config(config: IOAuth2ConfigInput) {
        this._config = oauth2ConfigFactory(config)
    }

    /**
     * Replaces the current configuration with a normalized copy.
     * @param config External configuration object
     */
    setConfig(config: IOAuth2ConfigInput = {}): void {
        this.config = config
    }

    /**
     * Merges the given parameters into the current configuration.
     * Incoming values are validated with `createParameters`. A parameter set to
     * `null` or `undefined` is removed from the current configuration.
     * @param parameters Parameters to merge into the configuration
     * @param functionName Caller name used in the error cause
     * @returns Merged and validated OAuth2 parameters
     */
    private setParameters(
        parameters: IOAuth2CustomParameters,
        functionName = "",
    ): IOAuth2Parameters {
        return (this._config.parameters = createParameters(
            {
                ...((this._config.parameters ?? {}) as unknown as Record<string, unknown>),
                ...(parameters as unknown as Record<string, unknown>),
            } as unknown as IOAuth2CustomParameters,
            `setParameters ${functionName}`,
        ))
    }

    /**
     * Merges the given metadata into the current configuration.
     * Incoming fields are validated with `createMetadata`. A field set to
     * `null` or `undefined` is removed from the current configuration.
     * @param metadata Metadata fields to merge into the configuration
     * @param functionName Caller name used in the error cause
     * @returns Merged and validated OAuth2 metadata
     */
    private setMetadata(
        metadata: Record<string, unknown>,
        functionName = "",
    ): IOAuth2Metadata {
        return (this._config.metadata = createMetadata(
            {
                ...((this._config.metadata ?? {}) as Record<string, unknown>),
                ...metadata,
            },
            `setMetadata ${functionName}`,
        ))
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
     * @param customParameters Custom parameters for the discovery request
     * @param url Optional discovery endpoint URL override
     * @returns Promise with the validated discovery metadata
     */
    discovery = (customParameters: IOAuth2CustomParameters = {}, url?: string): Promise<IOAuth2Metadata> =>
        requestDiscovery(
            this.httpClient,
            this.config,
            (metadata, functionName) => this.setMetadata(metadata, functionName),
            customParameters,
            url,
        )
}
