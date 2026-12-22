/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for discovery endpoint URL resolution and metadata delegation
 */

import { HttpClient } from "@angular/common/http";
import { of } from "rxjs";
import { IOAuth2Config, IOAuth2CustomParameters, IOAuth2Metadata, discoveryParameters, payloadType } from "../domain";
import { discovery } from "./_discovery";

/** Creates an HttpClient stub that always emits the given response */
const createHttpClient = (response: payloadType = {}) => {
    const httpClient = {
        get: jasmine.createSpy("get").and.returnValue(of(response)),
    };

    return {
        httpClient: httpClient as unknown as HttpClient,
        get: httpClient.get as jasmine.Spy,
    }
}

/** Returns the rejection error so its message and cause can be asserted */
const rejection = async (promise: Promise<unknown>): Promise<Error> => {
    try {
        await promise;
    } catch (error) {
        return error as Error;
    }

    throw new Error("Expected the request to be rejected")
}

describe("discovery", () => {
    it("should request the explicit URL and return validated metadata", async () => {
        const response = { issuer: "https://issuer.example.com" };
        const validated = { issuer: "https://issuer.example.com" } as unknown as IOAuth2Metadata;
        const { httpClient, get } = createHttpClient(response);
        const parameters = { filter: jasmine.createSpy("filter").and.returnValue({}) };
        const config = { parameters } as unknown as IOAuth2Config;
        const setMetadata = jasmine.createSpy("setMetadata").and.returnValue(validated);

        const result = await discovery(
            httpClient,
            config,
            setMetadata,
            {},
            "https://issuer.example.com/.well-known/openid-configuration",
        );

        expect(get).toHaveBeenCalledTimes(1);
        expect(get.calls.mostRecent().args[0]).toBe("https://issuer.example.com/.well-known/openid-configuration");
        expect(setMetadata).toHaveBeenCalledOnceWith(
            jasmine.objectContaining({ issuer: "https://issuer.example.com" }),
            "request discovery",
        );
        expect(result).toBe(validated)
    });

    it("should use the configured discovery endpoint when URL is not provided", async () => {
        const { httpClient, get } = createHttpClient({ issuer: "https://issuer.example.com" });
        const parameters = { filter: jasmine.createSpy("filter").and.returnValue({}) };
        const config = {
            parameters,
            options: { discovery_endpoint: "https://issuer.example.com/.well-known/openid-configuration" },
        } as unknown as IOAuth2Config;
        const setMetadata = jasmine.createSpy("setMetadata").and.returnValue({} as unknown as IOAuth2Metadata);

        await discovery(httpClient, config, setMetadata);

        expect(get.calls.mostRecent().args[0]).toBe("https://issuer.example.com/.well-known/openid-configuration")
    });

    it("should build the discovery URL from issuer metadata", async () => {
        const { httpClient, get } = createHttpClient({ issuer: "https://issuer.example.com" });
        const parameters = { filter: jasmine.createSpy("filter").and.returnValue({}) };
        const config = {
            parameters,
            metadata: { issuer: "https://issuer.example.com" },
        } as unknown as IOAuth2Config;
        const setMetadata = jasmine.createSpy("setMetadata").and.returnValue({} as unknown as IOAuth2Metadata);

        await discovery(httpClient, config, setMetadata);

        expect(get.calls.mostRecent().args[0]).toBe("https://issuer.example.com/.well-known/openid-configuration")
    });

    it("should build the discovery URL from the iss parameter", async () => {
        const { httpClient, get } = createHttpClient({ issuer: "https://issuer.example.com" });
        const parameters = {
            iss: "https://issuer.example.com",
            filter: jasmine.createSpy("filter").and.returnValue({}),
        };
        const config = { parameters } as unknown as IOAuth2Config;
        const setMetadata = jasmine.createSpy("setMetadata").and.returnValue({} as unknown as IOAuth2Metadata);

        await discovery(httpClient, config, setMetadata);

        expect(get.calls.mostRecent().args[0]).toBe("https://issuer.example.com/.well-known/openid-configuration")
    });

    it("should filter discovery parameters and forward custom parameters", async () => {
        const { httpClient } = createHttpClient({ issuer: "https://issuer.example.com" });
        const customParameters = { foo: "bar" } as IOAuth2CustomParameters;
        const filtered = { ui_locales: "en" };
        const parameters = { filter: jasmine.createSpy("filter").and.returnValue(filtered) };
        const config = { parameters } as unknown as IOAuth2Config;
        const setMetadata = jasmine.createSpy("setMetadata").and.returnValue({} as unknown as IOAuth2Metadata);

        await discovery(
            httpClient,
            config,
            setMetadata,
            customParameters,
            "https://issuer.example.com/.well-known/openid-configuration",
        );

        expect(parameters.filter).toHaveBeenCalledOnceWith(discoveryParameters, customParameters)
    });

    it("should reject when no discovery URL can be resolved", async () => {
        const { httpClient, get } = createHttpClient();
        const parameters = { filter: jasmine.createSpy("filter").and.returnValue({}) };
        const config = { parameters } as unknown as IOAuth2Config;
        const setMetadata = jasmine.createSpy("setMetadata");

        const error = await rejection(discovery(httpClient, config, setMetadata));

        expect(error.message).toBe("The value of the 'url' method parameter or the 'discovery_endpoint' configuration option or the 'issuer' metadata field or the 'iss' standard parameter is missing.");
        expect(error.cause).toBe("oauth2 discovery");
        expect(get).not.toHaveBeenCalled();
        expect(setMetadata).not.toHaveBeenCalled()
    });
})
