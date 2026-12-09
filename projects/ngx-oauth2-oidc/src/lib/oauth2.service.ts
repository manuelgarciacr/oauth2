/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Injects the OAuth2 configuration token and keeps a normalized copy of the
 * configuration built by `oauth2ConfigFactory`.
 */

import { Inject, Injectable, InjectionToken } from "@angular/core";
import { IOAuth2Config } from "../domain";
import { oauth2ConfigFactory } from "../functions";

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
}
