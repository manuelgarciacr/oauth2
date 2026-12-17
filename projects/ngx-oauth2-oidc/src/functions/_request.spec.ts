/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for OAuth2 endpoint requests, response parsing and error causes
 */

import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { of } from "rxjs";
import { IOAuth2CustomParameters, IOAuth2Metadata, IOAuth2Parameters, payloadType } from "../domain";
import { createMetadata } from "./_createMetadata";
import { createParameters } from "./_createParameters";
import { request } from "./_request";

/** Request options recorded by the HttpClient stub */
type requestOptionsType = {
    headers: HttpHeaders;
    params: HttpParams;
}

/** Creates an HttpClient stub that always emits the given response */
const createHttpClient = (response: payloadType = {}) => {
    const httpClient = {
        get: jasmine.createSpy("get").and.returnValue(of(response)),
        post: jasmine.createSpy("post").and.returnValue(of(response)),
    };

    return {
        httpClient: httpClient as unknown as HttpClient,
        get: httpClient.get as jasmine.Spy,
        post: httpClient.post as jasmine.Spy,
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

/** Validating setParameters callback for tests */
const setParameters = jasmine.createSpy("setParameters").and.callFake(
    (parameters: IOAuth2CustomParameters): IOAuth2Parameters =>
        createParameters(parameters, "setParameters"),
)

/** Validating setMetadata callback for tests */
const setMetadata = jasmine.createSpy("setMetadata").and.callFake(
    (metadata: Record<string, unknown>): IOAuth2Metadata =>
        createMetadata(metadata, "setMetadata"),
)

describe("request", () => {
    beforeEach(() => {
        setParameters.calls.reset();
        setMetadata.calls.reset();
    });

    it("should reject a missing URL with the request cause", async () => {
        const { httpClient } = createHttpClient();

        const error = await rejection(
            request(httpClient, {}, setParameters, setMetadata, "GET", "", {}, "token")
        );

        expect(error.message).toBe("missing endpoint.");
        expect(error.cause).toBe("oauth2 request token")
    });

    it("should navigate to the endpoint with stringified parameters", async () => {
        const navigate = jasmine.createSpy("navigate");
        const { httpClient } = createHttpClient();
        const parameters = {
            client_id: "client",
            scope: ["openid", "profile"],
        };

        const result = await request(
            httpClient,
            {},
            setParameters,
            setMetadata,
            "HREF",
            "https://example.com/authorize",
            parameters,
            "authorization",
            navigate
        );

        const target = navigate.calls.mostRecent().args[0] as string;

        expect(navigate).toHaveBeenCalledTimes(1);
        expect(target).toContain("https://example.com/authorize?");
        expect(target).toContain("client_id=client");
        expect(target).toContain("scope=openid");
        expect(result).toEqual({})
    });

    it("should parse GET responses into validated parameters", async () => {
        const { httpClient, get, post } = createHttpClient({
            access_token: "access-token",
            expires_in: "3600",
        });

        const result = await request(
            httpClient,
            {},
            setParameters,
            setMetadata,
            "GET",
            "https://example.com/token",
            {},
            "token"
        );

        expect(get).toHaveBeenCalledTimes(1);
        expect(post).not.toHaveBeenCalled();
        expect(get.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({
            observe: "body",
        }));
        expect(setParameters).toHaveBeenCalledTimes(1);
        expect(setParameters.calls.mostRecent().args[0]).toEqual({
            access_token: "access-token",
            expires_in: 3600,
        });
        expect({ ...result } as Record<string, unknown>).toEqual({
            access_token: "access-token",
            expires_in: 3600,
        })
    });

    it("should send POST parameters as query params with the configured content type", async () => {
        const { httpClient, post } = createHttpClient({ access_token: "access-token" });

        await request(
            httpClient,
            { content_type: "application/json" },
            setParameters,
            setMetadata,
            "POST",
            "https://example.com/token",
            { token: "refresh-token" },
            "token"
        );

        const options = post.calls.mostRecent().args[2] as requestOptionsType;

        expect(post.calls.mostRecent().args[0]).toBe("https://example.com/token");
        expect(post.calls.mostRecent().args[1]).toBe("null");
        expect(options.headers.get("Content-Type")).toBe("application/json");
        expect(options.params.get("token")).toBe("refresh-token");
        expect(setParameters).toHaveBeenCalledTimes(1);
        expect(setParameters.calls.mostRecent().args[0]).toEqual({ access_token: "access-token" })
    });

    it("should parse discovery responses into validated metadata", async () => {
        const { httpClient } = createHttpClient({
            issuer: "https://issuer.example.com",
            response_types_supported: "code id_token",
        });

        const result = await request(
            httpClient,
            {},
            setParameters,
            setMetadata,
            "GET",
            "https://issuer.example.com/.well-known/openid-configuration",
            {},
            "discovery"
        );

        expect(setMetadata).toHaveBeenCalledOnceWith({
            issuer: "https://issuer.example.com",
            response_types_supported: ["code", "id_token"],
        });
        expect(setParameters).not.toHaveBeenCalled();
        expect({ ...result } as Record<string, unknown>).toEqual({
            issuer: "https://issuer.example.com",
            response_types_supported: ["code", "id_token"],
        })
    });

    it("should send the revocation token in the header without mutating parameters", async () => {
        const { httpClient, post } = createHttpClient();
        const parameters = {
            token: "refresh-token",
            token_type_hint: "refresh_token" as const,
        };

        await request(
            httpClient,
            { revocation_bearer_header: true },
            setParameters,
            setMetadata,
            "POST",
            "https://example.com/revoke",
            parameters,
            "revocation"
        );

        const options = post.calls.mostRecent().args[2] as requestOptionsType;

        expect(parameters["token"]).toBe("refresh-token");
        expect(options.headers.get("Authorization")).toBe("Bearer refresh-token");
        expect(options.params.get("token")).toBeNull();
        expect(options.params.get("token_type_hint")).toBe("refresh_token")
    });

    it("should keep the token in query parameters outside revocation", async () => {
        const { httpClient, post } = createHttpClient();

        await request(
            httpClient,
            { revocation_bearer_header: true },
            setParameters,
            setMetadata,
            "POST",
            "https://example.com/token",
            { token: "access-token" },
            "token"
        );

        const options = post.calls.mostRecent().args[2] as requestOptionsType;

        expect(options.headers.has("Authorization")).toBeFalse();
        expect(options.params.get("token")).toBe("access-token")
    });

    it("should pass the request name to parseParameters errors", async () => {
        const { httpClient } = createHttpClient({ claims: "not json" });

        const error = await rejection(
            request(
                httpClient,
                {},
                setParameters,
                setMetadata,
                "GET",
                "https://example.com/token",
                {},
                "token"
            )
        );

        expect(error.message).toBe('The parameter "claims" has an invalid type');
        expect(error.cause).toBe("oauth2 parseParameters request token")
    });

    it("should pass the request name to stringifyParameters errors", async () => {
        const { httpClient } = createHttpClient();
        const parameters = { expires_in: "not-a-number" } as unknown as IOAuth2CustomParameters;

        const error = await rejection(
            request(
                httpClient,
                {},
                setParameters,
                setMetadata,
                "POST",
                "https://example.com/revoke",
                parameters,
                "revocation"
            )
        );

        expect(error.message).toBe('The parameter "expires_in" has an invalid type');
        expect(error.cause).toBe("oauth2 stringifyParameters request revocation")
    });
})
