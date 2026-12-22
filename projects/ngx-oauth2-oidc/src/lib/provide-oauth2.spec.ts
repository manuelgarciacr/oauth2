/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Specs for the OAuth2 environment providers factory
 */

import { TestBed } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import { provideHttpClientTesting } from "@angular/common/http/testing";
import { OAUTH2_CONFIG_TOKEN, Oauth2Service } from "./oauth2.service";
import { provideOAuth2 } from "./provide-oauth2";

describe("provideOAuth2", () => {
    const configure = (config?: Parameters<typeof provideOAuth2>[0]): TestBed =>
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideOAuth2(config),
            ],
        });

    it("should provide Oauth2Service", () => {
        configure()

        expect(TestBed.inject(Oauth2Service)).toBeTruthy()
    });

    it("should provide OAUTH2_CONFIG_TOKEN with the given config", () => {
        const config = {
            options: {},
            metadata: {},
            parameters: {},
        }

        configure(config)

        expect(TestBed.inject(OAUTH2_CONFIG_TOKEN)).toEqual(config)
    });

    it("should provide OAUTH2_CONFIG_TOKEN as an empty object when no config is passed", () => {
        configure()

        expect(TestBed.inject(OAUTH2_CONFIG_TOKEN)).toEqual({})
    });

    it("should use an empty object as default when undefined is passed", () => {
        configure()

        expect(TestBed.inject(OAUTH2_CONFIG_TOKEN)).toEqual({})
    })
})
