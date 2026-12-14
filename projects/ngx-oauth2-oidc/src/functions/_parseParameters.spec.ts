/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for parsing OAuth2 parameters from string-based sources
 */

import { IOAuth2Parameters, stringsObjectType } from "../domain";
import { parseParameters } from "./_parseParameters";

/** Calls parseParameters with an invalid runtime source without type errors */
const parseFromUnknown = (source: unknown) =>
    parseParameters(source as stringsObjectType);

/** Returns only enumerable properties, excluding the filter method */
const enumerableParameters = (
    parameters: IOAuth2Parameters,
): Record<string, unknown> => ({ ...parameters });

describe("parseParameters", () => {
    it("should parse known string parameters", () => {
        const parameters = parseParameters({
            access_token: "access-token",
            client_id: "client",
            redirect_uri: "https://example.com/callback",
            code_challenge_method: "S256",
            token_type_hint: "refresh_token",
        });

        expect(parameters.access_token).toBe("access-token");
        expect(parameters.client_id).toBe("client");
        expect(parameters.redirect_uri).toBe("https://example.com/callback");
        expect(parameters.code_challenge_method).toBe("S256");
        expect(parameters.token_type_hint).toBe("refresh_token")
    });

    it("should parse numeric parameters", () => {
        const parameters = parseParameters({
            expires_in: "3600",
            max_age: "0",
        });

        expect(parameters.expires_in).toBe(3600);
        expect(parameters.max_age).toBe(0)
    });

    it("should parse space-delimited array parameters", () => {
        const parameters = parseParameters({
            scope: "openid profile email",
            response_type: "code id_token",
            prompt: "login consent",
        });

        expect(parameters.scope).toEqual(["openid", "profile", "email"]);
        expect(parameters.response_type).toEqual(["code", "id_token"]);
        expect(parameters.prompt).toEqual(["login", "consent"])
    });

    it("should keep claims with valid JSON as a string", () => {
        const claims = JSON.stringify({ userinfo: { email: { essential: true } } })
        const parameters = parseParameters({ claims });

        expect(parameters.claims).toBe(claims)
    });

    it("should ignore empty string values", () => {
        const parameters = parseParameters({
            access_token: "",
            scope: "",
            expires_in: "",
            client_id: "client",
        });

        expect(parameters.access_token).toBeUndefined();
        expect(parameters.scope).toBeUndefined();
        expect(parameters.expires_in).toBeUndefined();
        expect(parameters.client_id).toBe("client")
    });

    it("should reject unknown parameters", () => {
        expect(() => parseParameters({
            custom_param: "custom-value",
            client_id: "client",
        })).toThrowError('The parameter "custom_param" does not exist')
    });

    it("should return an empty object for an empty source", () => {
        expect(enumerableParameters(parseParameters())).toEqual({});
        expect(enumerableParameters(parseParameters({}))).toEqual({})
    });

    it("should throw when a known parameter value is invalid", () => {
        expect(() => parseParameters({ expires_in: "soon" })).toThrowError(
            'The parameter "expires_in" has an invalid type',
        );
        expect(() => parseParameters({ max_age: "1.2.3" })).toThrowError(
            'The parameter "max_age" has an invalid type',
        );
        expect(() => parseParameters({ code_challenge_method: "sha256" })).toThrowError(
            'The parameter "code_challenge_method" has an invalid type',
        );
        expect(() => parseParameters({ prompt: "login none" })).toThrowError(
            'The parameter "prompt" has an invalid type',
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

        expect((error as Error).cause).toBe("oauth2 callback")
    });

    it("should expose the filter method", () => {
        const parameters = parseParameters({
            client_id: "client",
            scope: "openid profile",
        });

        expect(parameters.filter(["client_id", "scope"])).toEqual({
            client_id: "client",
            scope: ["openid", "profile"],
        })
    })
});
