/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for OAuth2/OIDC discovery metadata validation
 */

import { createMetadata } from "./_createMetadata";

/** Calls createMetadata with an invalid runtime source without type errors */
const createFromUnknown = (source: unknown) =>
    createMetadata(source as Record<string, unknown>);

describe("createMetadata", () => {
    it("should create a metadata object with valid fields", () => {
        const source = {
            issuer: "https://issuer.example.com",
            authorization_endpoint: "https://issuer.example.com/authorize",
            token_endpoint: "https://issuer.example.com/token",
            jwks_uri: "https://issuer.example.com/jwks",
            scopes_supported: ["openid", "profile"],
            response_types_supported: ["code"],
            grant_types_supported: ["authorization_code"],
            claims_supported: ["sub", "name"],
            authorization_response_iss_parameter_supported: true,
            require_pushed_authorization_requests: false,
        }

        expect(createMetadata(source)).toEqual(source)
    });

    it("should return an empty object for an empty source", () => {
        expect(createMetadata()).toEqual({});
        expect(createMetadata({})).toEqual({})
    });

    it("should ignore undefined and null fields", () => {
        const metadata = createFromUnknown({
            issuer: undefined,
            scopes_supported: null,
        });

        expect(metadata).toEqual({})
    });

    it("should keep unknown fields and warn about them", () => {
        const errorSpy = spyOn(console, "error");

        const metadata = createFromUnknown({
            issuer: "https://issuer.example.com",
            unknown_field: "value",
        });

        expect(errorSpy).toHaveBeenCalled();
        expect(errorSpy.calls.mostRecent().args[0]).toBe(
            'WARNING: Unexpected metadata field "unknown_field".'
        );
        expect(errorSpy.calls.mostRecent().args[1]).toEqual({
            cause: "oauth2 createMetadata",
        });
        expect((metadata as Record<string, unknown>)["unknown_field"]).toBe("value");
        expect(metadata.issuer).toBe("https://issuer.example.com")
    });

    it("should accept mtls endpoint aliases as a string record", () => {
        const metadata = createMetadata({
            mtls_endpoint_aliases: {
                token_endpoint: "https://mtls.example.com/token",
                revocation_endpoint: "https://mtls.example.com/revo",
            },
        });

        expect(metadata.mtls_endpoint_aliases).toEqual({
            token_endpoint: "https://mtls.example.com/token",
            revocation_endpoint: "https://mtls.example.com/revo",
        })
    });

    it("should throw when a known field has an invalid type", () => {
        expect(() => createFromUnknown({ issuer: 123 })).toThrowError(
            'The metadata field "issuer" has an invalid type',
        );
        expect(() => createFromUnknown({ scopes_supported: "openid" })).toThrowError(
            'The metadata field "scopes_supported" has an invalid type',
        );
        expect(() => createFromUnknown({ scopes_supported: ["openid", 1] })).toThrowError(
            'The metadata field "scopes_supported" has an invalid type',
        );
        expect(() =>
            createFromUnknown({ authorization_response_iss_parameter_supported: "true" }),
        ).toThrowError(
            'The metadata field "authorization_response_iss_parameter_supported" has an invalid type',
        );
        expect(() => createFromUnknown({ authorization_endpoint: 42 })).toThrowError(
            'The metadata field "authorization_endpoint" has an invalid type',
        );
        expect(() => createFromUnknown({ mtls_endpoint_aliases: ["https://mtls.example.com/token"] })).toThrowError(
            'The metadata field "mtls_endpoint_aliases" has an invalid type',
        );
        expect(() => createFromUnknown({ mtls_endpoint_aliases: { token_endpoint: 1 } })).toThrowError(
            'The metadata field "mtls_endpoint_aliases" has an invalid type',
        )
    });

    it("should attach the caller name to the error cause", () => {
        let sourceError: unknown;
        let typeError: unknown;

        try {
            createFromUnknown(null)
        } catch (caught) {
            sourceError = caught
        }

        try {
            createFromUnknown({ issuer: 123 })
        } catch (caught) {
            typeError = caught
        }

        expect((sourceError as Error).cause).toBe("oauth2 createMetadata");
        expect((typeError as Error).cause).toBe("oauth2 createMetadata")
    });

    it("should throw when the source is not an object", () => {
        expect(() => createFromUnknown(null)).toThrowError(
            "The OAuth2 metadata source must be an object",
        );
        expect(() => createFromUnknown([])).toThrowError(
            "The OAuth2 metadata source must be an object",
        );
        expect(() => createFromUnknown("metadata")).toThrowError(
            "The OAuth2 metadata source must be an object",
        )
    });

    it("should not expose a filter method", () => {
        const metadata = createMetadata({ issuer: "https://issuer.example.com" });

        expect((metadata as unknown as Record<string, unknown>)["filter"]).toBeUndefined();
        expect(Object.keys(metadata)).not.toContain("filter")
    })
});
