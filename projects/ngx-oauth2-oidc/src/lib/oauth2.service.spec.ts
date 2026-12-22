/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Specs for the OAuth2 configuration service
 */

import { provideHttpClient } from "@angular/common/http";
import { provideHttpClientTesting } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { IOAuth2Config, IOAuth2ConfigInput, IOAuth2CustomParameters } from "../domain";
import { OAUTH2_CONFIG_TOKEN, Oauth2Service } from "./oauth2.service";

describe("Oauth2Service", () => {
    const createService = (config: IOAuth2ConfigInput = {}): Oauth2Service => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: OAUTH2_CONFIG_TOKEN, useValue: config },
            ],
        });

        return TestBed.inject(Oauth2Service)
    }

    const configOf = (service: Oauth2Service): IOAuth2Config =>
        (service as unknown as { _config: IOAuth2Config })._config

    const setParameters = (
        service: Oauth2Service,
        parameters: IOAuth2CustomParameters,
        functionName?: string,
    ): void =>
        (service as unknown as {
            setParameters: (parameters: IOAuth2CustomParameters, functionName?: string) => void
        }).setParameters(parameters, functionName)

    const setMetadata = (
        service: Oauth2Service,
        metadata: Record<string, unknown>,
        functionName?: string,
    ): void =>
        (service as unknown as {
            setMetadata: (metadata: Record<string, unknown>, functionName?: string) => void
        }).setMetadata(metadata, functionName)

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

    it("should replace the config with setConfig", () => {
        const service = createService({ options: {} });
        service.setConfig({ OPTIONS: { TAG: "other" } } as unknown as IOAuth2Config);

        expect(configOf(service).options?.tag).toBe("other")
    })

    it("should merge parameters and keep existing ones", () => {
        const service = createService({
            parameters: { redirect_uri: "https://app.example.com/cb" },
        } as unknown as IOAuth2Config);

        setParameters(service, { client_id: "abc" });

        const parameters = configOf(service).parameters

        expect(parameters?.redirect_uri).toBe("https://app.example.com/cb");
        expect(parameters?.client_id).toBe("abc")
    })

    it("should overwrite an existing parameter", () => {
        const service = createService({
            parameters: { client_id: "old" },
        } as unknown as IOAuth2Config);

        setParameters(service, { client_id: "new" });

        expect(configOf(service).parameters?.client_id).toBe("new")
    })

    it("should remove a parameter when the value is null", () => {
        const service = createService({
            parameters: {
                client_id: "abc",
                redirect_uri: "https://app.example.com/cb",
            },
        } as unknown as IOAuth2Config);

        setParameters(service, { client_id: null } as unknown as IOAuth2CustomParameters);

        const parameters = configOf(service).parameters

        expect(parameters?.client_id).toBeUndefined();
        expect(parameters?.redirect_uri).toBe("https://app.example.com/cb")
    })

    it("should remove a parameter when the value is undefined", () => {
        const service = createService({
            parameters: { client_id: "abc" },
        } as unknown as IOAuth2Config);

        setParameters(service, { client_id: undefined });

        expect(configOf(service).parameters?.client_id).toBeUndefined()
    })

    it("should keep the filter method after updating parameters", () => {
        const service = createService({
            parameters: { redirect_uri: "https://app.example.com/cb" },
        } as unknown as IOAuth2Config);

        setParameters(service, { client_id: "abc" });

        const parameters = configOf(service).parameters

        expect(parameters?.filter).toEqual(jasmine.any(Function));
        expect(parameters?.filter(["client_id", "redirect_uri"])).toEqual({
            client_id: "abc",
            redirect_uri: "https://app.example.com/cb",
        })
    })

    it("should throw on unknown parameters without mutating the config", () => {
        const service = createService({
            parameters: { client_id: "abc" },
        } as unknown as IOAuth2Config);

        expect(() => setParameters(service, { unknown: "value" })).toThrowError(
            'The parameter "unknown" does not exist',
        );
        expect(configOf(service).parameters?.client_id).toBe("abc")
    })

    it("should throw on invalid parameter types without mutating the config", () => {
        const service = createService({
            parameters: { client_id: "abc" },
        } as unknown as IOAuth2Config);

        expect(() =>
            setParameters(service, { client_id: 123 } as unknown as IOAuth2CustomParameters),
        ).toThrowError('The parameter "client_id" has an invalid type');
        expect(configOf(service).parameters?.client_id).toBe("abc")
    })

    it("should use the caller name in parameter error causes", () => {
        const service = createService();

        try {
            setParameters(service, { unknown: "value" }, "request token")
            fail("Expected setParameters to throw")
        } catch (error) {
            expect((error as Error).cause).toBe(
                "oauth2 createParameters setParameters request token",
            )
        }
    })

    it("should merge metadata and keep existing fields", () => {
        const service = createService({
            metadata: { issuer: "https://issuer.example.com" },
        } as unknown as IOAuth2Config);

        setMetadata(service, { authorization_endpoint: "https://issuer.example.com/authorize" });

        const metadata = configOf(service).metadata

        expect(metadata?.issuer).toBe("https://issuer.example.com");
        expect(metadata?.authorization_endpoint).toBe("https://issuer.example.com/authorize")
    })

    it("should overwrite an existing metadata field", () => {
        const service = createService({
            metadata: { issuer: "https://old.example.com" },
        } as unknown as IOAuth2Config);

        setMetadata(service, { issuer: "https://new.example.com" });

        expect(configOf(service).metadata?.issuer).toBe("https://new.example.com")
    })

    it("should remove a metadata field when the value is null", () => {
        const service = createService({
            metadata: {
                issuer: "https://issuer.example.com",
                authorization_endpoint: "https://issuer.example.com/authorize",
            },
        } as unknown as IOAuth2Config);

        setMetadata(service, { issuer: null });

        const metadata = configOf(service).metadata

        expect(metadata?.issuer).toBeUndefined();
        expect(metadata?.authorization_endpoint).toBe("https://issuer.example.com/authorize")
    })

    it("should remove a metadata field when the value is undefined", () => {
        const service = createService({
            metadata: { issuer: "https://issuer.example.com" },
        } as unknown as IOAuth2Config);

        setMetadata(service, { issuer: undefined });

        expect(configOf(service).metadata?.issuer).toBeUndefined()
    })

    it("should keep unknown metadata fields and warn about them", () => {
        const errorSpy = spyOn(console, "error");
        const service = createService({
            metadata: { issuer: "https://issuer.example.com" },
        } as unknown as IOAuth2Config);

        setMetadata(service, { unknown_field: "value" });

        expect(errorSpy).toHaveBeenCalled();
        expect(errorSpy.calls.mostRecent().args[0]).toBe(
            'WARNING: Unexpected metadata field "unknown_field".'
        );
        expect(errorSpy.calls.mostRecent().args[1]).toEqual({
            cause: "oauth2 createMetadata setMetadata",
        });
        expect((configOf(service).metadata as Record<string, unknown>)["unknown_field"]).toBe("value");
        expect(configOf(service).metadata?.issuer).toBe("https://issuer.example.com")
    })

    it("should throw on invalid metadata types without mutating the config", () => {
        const service = createService({
            metadata: { issuer: "https://issuer.example.com" },
        } as unknown as IOAuth2Config);

        expect(() => setMetadata(service, { issuer: 123 })).toThrowError(
            'The metadata field "issuer" has an invalid type',
        );
        expect(configOf(service).metadata?.issuer).toBe("https://issuer.example.com")
    })

    it("should use the caller name in metadata error causes", () => {
        const service = createService();
        const errorSpy = spyOn(console, "error");

        setMetadata(service, { unknown_field: "value" }, "request discovery");

        expect(errorSpy.calls.mostRecent().args[1]).toEqual({
            cause: "oauth2 createMetadata setMetadata request discovery",
        })
    })

    it("should keep the default cause when no caller name is given", () => {
        const service = createService();
        const errorSpy = spyOn(console, "error");

        setMetadata(service, { unknown_field: "value" });

        expect(errorSpy.calls.mostRecent().args[1]).toEqual({
            cause: "oauth2 createMetadata setMetadata",
        })
    })
})
