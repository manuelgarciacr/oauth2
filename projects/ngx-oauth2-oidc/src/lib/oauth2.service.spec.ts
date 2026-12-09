/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Specs for the OAuth2 configuration service
 */

import { TestBed } from "@angular/core/testing";
import { IOAuth2Config } from "../domain";
import { OAUTH2_CONFIG_TOKEN, Oauth2Service } from "./oauth2.service";

describe("Oauth2Service", () => {
    const createService = (config: IOAuth2Config = {}): Oauth2Service => {
        TestBed.configureTestingModule({
            providers: [{ provide: OAUTH2_CONFIG_TOKEN, useValue: config }],
        });

        return TestBed.inject(Oauth2Service)
    }

    const configOf = (service: Oauth2Service): IOAuth2Config =>
        (service as unknown as { _config: IOAuth2Config })._config

    it("should be created", () => {
        expect(createService()).toBeTruthy()
    });

    it("should normalize section and property names", () => {
        const service = createService({ OPTIONS: { TAG: "app" } } as unknown as IOAuth2Config);

        expect(configOf(service).options?.tag).toBe("app")
    });

    it("should build a default config when the token is empty", () => {
        const config = configOf(createService());
        const expected = window.location.href.split("#")[0].split("?")[0]

        expect(config.options).toEqual({});
        expect(config.metadata).toEqual({});
        expect(config.parameters?.redirect_uri).toBe(expected)
    });

    it("should keep an explicit redirect_uri", () => {
        const config = configOf(createService({
            parameters: { redirect_uri: "https://example.com/cb" },
        } as unknown as IOAuth2Config));

        expect(config.parameters?.redirect_uri).toBe("https://example.com/cb")
    });

    it("should throw on unexpected sections", () => {
        expect(() => createService({ unknown: {} } as unknown as IOAuth2Config))
            .toThrowError(/Unexpected initial configuration section/)
    });

    it("should replace the config on assignment", () => {
        const service = createService({ options: {} });
        service.config = { OPTIONS: { TAG: "other" } } as unknown as IOAuth2Config;

        expect(configOf(service).options?.tag).toBe("other")
    })
})
