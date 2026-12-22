/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for OAuth2 endpoint requests and delegation to setData
 */

import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { of } from "rxjs";
import { IOAuth2CustomParameters, IOAuth2Metadata, IOAuth2Parameters, payloadType } from "../domain";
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

describe("request", () => {
    const setData = jasmine.createSpy("setData");

    beforeEach(() => {
        setData.calls.reset();
    });

    it("should reject a missing URL with the request cause", async () => {
        const { httpClient } = createHttpClient();

        const error = await rejection(
            request(httpClient, {}, setData, "GET", "", {}, "token")
        );

        expect(error.message).toBe("missing endpoint.");
        expect(error.cause).toBe("request token");
        expect(setData).not.toHaveBeenCalled()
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
            setData,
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
        expect(result).toEqual({});
        expect(setData).not.toHaveBeenCalled()
    });

    it("should delegate GET responses to setData", async () => {
        const response = { access_token: "access-token", expires_in: "3600" };
        const validated = { access_token: "access-token", expires_in: 3600 } as unknown as IOAuth2Parameters;
        setData.and.returnValue(validated);
        const { httpClient, get, post } = createHttpClient(response);

        const result = await request(
            httpClient,
            {},
            setData,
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
        expect(setData).toHaveBeenCalledOnceWith(response, "request token");
        expect(result).toBe(validated)
    });

    it("should send POST parameters as query params with the configured content type", async () => {
        const response = { access_token: "access-token" };
        setData.and.returnValue(response as unknown as IOAuth2Parameters);
        const { httpClient, post } = createHttpClient(response);

        await request(
            httpClient,
            { content_type: "application/json" },
            setData,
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
        expect(setData).toHaveBeenCalledOnceWith(response, "request token")
    });

    it("should delegate discovery responses to setData", async () => {
        const response = {
            issuer: "https://issuer.example.com",
            response_types_supported: "code id_token",
        };
        const validated = {
            issuer: "https://issuer.example.com",
            response_types_supported: ["code", "id_token"],
        } as unknown as IOAuth2Metadata;
        setData.and.returnValue(validated);
        const { httpClient } = createHttpClient(response);

        const result = await request(
            httpClient,
            {},
            setData,
            "GET",
            "https://issuer.example.com/.well-known/openid-configuration",
            {},
            "discovery"
        );

        expect(setData).toHaveBeenCalledOnceWith(response, "request discovery");
        expect(result).toBe(validated)
    });

    it("should send the revocation token in the header without mutating parameters", async () => {
        setData.and.returnValue({} as unknown as IOAuth2Parameters);
        const { httpClient, post } = createHttpClient();
        const parameters = {
            token: "refresh-token",
            token_type_hint: "refresh_token" as const,
        };

        await request(
            httpClient,
            { revocation_bearer_header: true },
            setData,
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
        setData.and.returnValue({} as unknown as IOAuth2Parameters);
        const { httpClient, post } = createHttpClient();

        await request(
            httpClient,
            { revocation_bearer_header: true },
            setData,
            "POST",
            "https://example.com/token",
            { token: "access-token" },
            "token"
        );

        const options = post.calls.mostRecent().args[2] as requestOptionsType;

        expect(options.headers.has("Authorization")).toBeFalse();
        expect(options.params.get("token")).toBe("access-token")
    });

    it("should propagate setData errors", async () => {
        const { httpClient } = createHttpClient({ access_token: "access-token" });
        const expected = new Error("invalid response");
        setData.and.throwError(expected);

        const error = await rejection(
            request(
                httpClient,
                {},
                setData,
                "GET",
                "https://example.com/token",
                {},
                "token"
            )
        );

        expect(error).toBe(expected)
    });

    it("should pass the request name to stringifyParameters errors", async () => {
        const { httpClient } = createHttpClient();
        const parameters = { expires_in: "not-a-number" } as unknown as IOAuth2CustomParameters;

        const error = await rejection(
            request(
                httpClient,
                {},
                setData,
                "POST",
                "https://example.com/revoke",
                parameters,
                "revocation"
            )
        );

        expect(error.message).toBe('The parameter "expires_in" has an invalid type');
        expect(error.cause).toBe("oauth2 stringifyParameters request revocation");
        expect(setData).not.toHaveBeenCalled()
    })
})
