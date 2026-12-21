/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Specs for the OAuth2 environment providers factory
 */

import { TestBed } from "@angular/core/testing";
import {
    OAUTH2_CONFIG_TOKEN,
    Oauth2Service,
    provideOAuth2,
} from "ngx-oauth2-oidc";

describe("provideOAuth2", () => {
    it("should provide Oauth2Service", () => {
        TestBed.configureTestingModule({
            providers: [provideOAuth2()],
        });

        expect(TestBed.inject(Oauth2Service)).toBeTruthy()
    });

    it("should provide OAUTH2_CONFIG_TOKEN with the given config", () => {
        const config = {
            options: {},
            metadata: {},
            parameters: {},
        }

        TestBed.configureTestingModule({
            providers: [provideOAuth2(config)],
        });

        expect(TestBed.inject(OAUTH2_CONFIG_TOKEN)).toEqual(config)
    });

    it("should provide OAUTH2_CONFIG_TOKEN as an empty object when no config is passed", () => {
        TestBed.configureTestingModule({
            providers: [provideOAuth2()],
        });

        expect(TestBed.inject(OAUTH2_CONFIG_TOKEN)).toEqual({})
    });

    it("should use an empty object as default when undefined is passed", () => {
        TestBed.configureTestingModule({
            providers: [provideOAuth2(undefined)],
        });

        expect(TestBed.inject(OAUTH2_CONFIG_TOKEN)).toEqual({})
    })
})
