/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for parsing OAuth2 parameters from string-based sources
 */

import { IOAuth2CustomParameters, stringsObjectType } from "../domain";
import { parseParameters } from "./_parseParameters";

/** Calls parseParameters with an invalid runtime source without type errors */
const parseFromUnknown = (source: unknown) =>
    parseParameters(source as stringsObjectType);

describe("parseParameters", () => {
    it("should parse known string parameters", () => {
        const parameters: Record<string, unknown> = parseParameters({
            access_token: "access-token",
            client_id: "client",
            redirect_uri: "https://example.com/callback",
            code_challenge_method: "S256",
            token_type_hint: "refresh_token",
        });

        expect(parameters['access_token']).toBe("access-token");
        expect(parameters['client_id']).toBe("client");
        expect(parameters['redirect_uri']).toBe("https://example.com/callback");
        expect(parameters['code_challenge_method']).toBe("S256");
        expect(parameters['token_type_hint']).toBe("refresh_token")
    });

    it("should parse numeric parameters", () => {
        const parameters: Record<string, unknown> = parseParameters({
            expires_in: "3600",
            max_age: "0",
        });

        expect(parameters['expires_in']).toBe(3600);
        expect(parameters['max_age']).toBe(0)
    });

    it("should parse space-delimited array parameters", () => {
        const parameters: Record<string, unknown> = parseParameters({
            scope: "openid profile email",
            response_type: "code id_token",
            prompt: "login consent",
        });

        expect(parameters['scope']).toEqual(["openid", "profile", "email"]);
        expect(parameters['response_type']).toEqual(["code", "id_token"]);
        expect(parameters['prompt']).toEqual(["login", "consent"])
    });

    it("should parse claims as a JSON object", () => {
        const claims = { userinfo: { email: { essential: true } } }
        const parameters: Record<string, unknown> = parseParameters({ claims: JSON.stringify(claims) });

        expect(parameters['claims']).toEqual(claims)
    });

    it("should throw when claims is not a valid JSON object", () => {
        expect(() => parseParameters({ claims: "not json" })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => parseParameters({ claims: "{" })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => parseParameters({ claims: "[]" })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => parseParameters({ claims: '"x"' })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => parseParameters({ claims: "1" })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => parseParameters({ claims: "null" })).toThrowError(
            'The parameter "claims" has an invalid type',
        )
    });

    it("should ignore empty string values", () => {
        const parameters: Record<string, unknown> = parseParameters({
            access_token: "",
            scope: "",
            expires_in: "",
            client_id: "client",
        });

        expect(parameters['access_token']).toBeUndefined();
        expect(parameters['scope']).toBeUndefined();
        expect(parameters['expires_in']).toBeUndefined();
        expect(parameters['client_id']).toBe("client")
    });

    it("should keep unknown parameters as strings", () => {
        const parameters: Record<string, unknown> = parseParameters({
            custom_param: "custom-value",
            client_id: "client",
        });

        expect((parameters as unknown as Record<string, unknown>)["custom_param"]).toBe("custom-value");
        expect(parameters['client_id']).toBe("client")
    });

    it("should return an empty object for an empty source", () => {
        expect(parseParameters()).toEqual({});
        expect(parseParameters({})).toEqual({})
    });

    it("should throw when a numeric parameter value is invalid", () => {
        expect(() => parseParameters({ expires_in: "soon" })).toThrowError(
            'The parameter "expires_in" has an invalid type',
        );
        expect(() => parseParameters({ max_age: "1.2.3" })).toThrowError(
            'The parameter "max_age" has an invalid type',
        )
    });

    it("should throw when the source is not an object", () => {
        expect(() => parseFromUnknown(null)).toThrowError(
            "The OAuth2 parameters source must be an object",
        );
        expect(() => parseFromUnknown([])).toThrowError(
            "The OAuth2 parameters source must be an object",
        );
        expect(() => parseFromUnknown("parameters")).toThrowError(
            "The OAuth2 parameters source must be an object",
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
            parseParameters({ expires_in: "soon" })
        } catch (caught) {
            typeError = caught
        }

        expect((sourceError as Error).cause).toBe("oauth2 parseParameters");
        expect((typeError as Error).cause).toBe("oauth2 parseParameters")
    });

    it("should attach a custom function name to the error cause", () => {
        let error: unknown;

        try {
            parseParameters({ max_age: "soon" }, "callback")
        } catch (caught) {
            error = caught
        }

        expect((error as Error).cause).toBe("oauth2 parseParameters callback")
    });

    it("should return a plain parsed object", () => {
        const parameters: Record<string, unknown> = parseParameters({
            client_id: "client",
            scope: "openid profile",
        });

        expect(parameters).toEqual({
            client_id: "client",
            scope: ["openid", "profile"],
        })
    })
});
