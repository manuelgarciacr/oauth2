/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for parsing OAuth2/OIDC metadata from string-based sources
 */

import { stringsObjectType } from "../domain";
import { parseMetadata } from "./_parseMetadata";

/** Calls parseMetadata with an invalid runtime source without type errors */
const parseFromUnknown = (source: unknown) =>
    parseMetadata(source as stringsObjectType);

describe("parseMetadata", () => {
    it("should parse known string metadata fields", () => {
        const metadata = parseMetadata({
            issuer: "https://issuer.example.com",
            authorization_endpoint: "https://issuer.example.com/authorize",
            token_endpoint: "https://issuer.example.com/token",
            jwks_uri: "https://issuer.example.com/jwks",
        });

        expect(metadata["issuer"]).toBe("https://issuer.example.com");
        expect(metadata["authorization_endpoint"]).toBe("https://issuer.example.com/authorize");
        expect(metadata["token_endpoint"]).toBe("https://issuer.example.com/token");
        expect(metadata["jwks_uri"]).toBe("https://issuer.example.com/jwks")
    });

    it("should parse boolean metadata fields case-insensitively", () => {
        const metadata = parseMetadata({
            authorization_response_iss_parameter_supported: "true",
            require_pushed_authorization_requests: "FALSE",
            frontchannel_logout_supported: "True",
        });

        expect(metadata["authorization_response_iss_parameter_supported"]).toBeTrue();
        expect(metadata["require_pushed_authorization_requests"]).toBeFalse();
        expect(metadata["frontchannel_logout_supported"]).toBeTrue()
    });

    it("should parse space-delimited array metadata fields", () => {
        const metadata = parseMetadata({
            scopes_supported: "openid profile email",
            response_types_supported: "code id_token",
            grant_types_supported: "authorization_code refresh_token",
        });

        expect(metadata["scopes_supported"]).toEqual(["openid", "profile", "email"]);
        expect(metadata["response_types_supported"]).toEqual(["code", "id_token"]);
        expect(metadata["grant_types_supported"]).toEqual(["authorization_code", "refresh_token"])
    });

    it("should parse mtls_endpoint_aliases as a JSON object", () => {
        const metadata = parseMetadata({
            mtls_endpoint_aliases: JSON.stringify({
                token_endpoint: "https://mtls.example.com/token",
                revocation_endpoint: "https://mtls.example.com/revo",
                introspection_endpoint: "https://mtls.example.com/introspect",
            }),
        });

        expect(metadata["mtls_endpoint_aliases"]).toEqual({
            token_endpoint: "https://mtls.example.com/token",
            revocation_endpoint: "https://mtls.example.com/revo",
            introspection_endpoint: "https://mtls.example.com/introspect",
        })
    });

    it("should ignore empty string values", () => {
        const metadata = parseMetadata({
            issuer: "",
            scopes_supported: "",
            frontchannel_logout_supported: "",
            authorization_endpoint: "https://issuer.example.com/authorize",
        });

        expect(metadata["issuer"]).toBeUndefined();
        expect(metadata["scopes_supported"]).toBeUndefined();
        expect(metadata["frontchannel_logout_supported"]).toBeUndefined();
        expect(metadata["authorization_endpoint"]).toBe("https://issuer.example.com/authorize")
    });

    it("should keep unknown metadata fields as strings", () => {
        const metadata = parseMetadata({
            custom_metadata: "custom-value",
            issuer: "https://issuer.example.com",
        });

        expect(metadata["custom_metadata"]).toBe("custom-value");
        expect(metadata["issuer"]).toBe("https://issuer.example.com")
    });

    it("should return an empty object for an empty source", () => {
        expect(parseMetadata()).toEqual({});
        expect(parseMetadata({})).toEqual({})
    });

    it("should throw when a boolean metadata value is invalid", () => {
        expect(() => parseMetadata({ frontchannel_logout_supported: "yes" })).toThrowError(
            'The metadata field "frontchannel_logout_supported" has an invalid type',
        );
        expect(() => parseMetadata({ frontchannel_logout_supported: "1" })).toThrowError(
            'The metadata field "frontchannel_logout_supported" has an invalid type',
        )
    });

    it("should throw when mtls_endpoint_aliases is invalid", () => {
        expect(() => parseMetadata({ mtls_endpoint_aliases: "not json" })).toThrowError(
            'The metadata field "mtls_endpoint_aliases" has an invalid type',
        );
        expect(() => parseMetadata({ mtls_endpoint_aliases: "[]" })).toThrowError(
            'The metadata field "mtls_endpoint_aliases" has an invalid type',
        );
        expect(() => parseMetadata({ mtls_endpoint_aliases: '"value"' })).toThrowError(
            'The metadata field "mtls_endpoint_aliases" has an invalid type',
        );
        expect(() => parseMetadata({
            mtls_endpoint_aliases: JSON.stringify({ token_endpoint: 1 }),
        })).toThrowError(
            'The metadata field "mtls_endpoint_aliases" has an invalid type',
        )
    });

    it("should throw when the source is not an object", () => {
        expect(() => parseFromUnknown(null)).toThrowError(
            "The OAuth2 metadata source must be an object",
        );
        expect(() => parseFromUnknown([])).toThrowError(
            "The OAuth2 metadata source must be an object",
        );
        expect(() => parseFromUnknown("metadata")).toThrowError(
            "The OAuth2 metadata source must be an object",
        )
    });

    it("should attach the caller name to the error cause", () => {
        let sourceError: unknown;
        let typeError: unknown;

        try {
            parseFromUnknown(null)
        } catch (caught) {
            sourceError = caught
        }

        try {
            parseMetadata({ frontchannel_logout_supported: "yes" })
        } catch (caught) {
            typeError = caught
        }

        expect((sourceError as Error).cause).toBe("oauth2 parseMetadata");
        expect((typeError as Error).cause).toBe("oauth2 parseMetadata")
    });

    it("should attach a custom function name to the error cause", () => {
        let error: unknown;

        try {
            parseMetadata({ frontchannel_logout_supported: "yes" }, "discovery")
        } catch (caught) {
            error = caught
        }

        expect((error as Error).cause).toBe("oauth2 parseMetadata discovery")
    })
});
