/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for stringifying OAuth2 parameters into string-based sources
 */

import { IOAuth2CustomParameters } from "../domain";
import { stringifyParameters } from "./_stringifyParameters";

/** Calls stringifyParameters with an invalid runtime source without type errors */
const stringifyFromUnknown = (source: unknown, functionName?: string) =>
    stringifyParameters(source as IOAuth2CustomParameters, functionName);

describe("stringifyParameters", () => {
    it("should stringify known string parameters", () => {
        const parameters = stringifyParameters({
            access_token: "access-token",
            client_id: "client",
            redirect_uri: "https://example.com/callback",
            code_challenge_method: "S256",
            token_type_hint: "refresh_token",
        });

        expect(parameters).toEqual({
            access_token: "access-token",
            client_id: "client",
            redirect_uri: "https://example.com/callback",
            code_challenge_method: "S256",
            token_type_hint: "refresh_token",
        })
    });

    it("should stringify numeric parameters", () => {
        const parameters = stringifyParameters({
            expires_in: 3600,
            max_age: 0,
        });

        expect(parameters["expires_in"]).toBe("3600");
        expect(parameters["max_age"]).toBe("0")
    });

    it("should stringify space-delimited array parameters", () => {
        const parameters = stringifyParameters({
            scope: ["openid", "profile", "email"],
            response_type: ["code", "id_token"],
            prompt: ["login", "consent"],
        });

        expect(parameters["scope"]).toBe("openid profile email");
        expect(parameters["response_type"]).toBe("code id_token");
        expect(parameters["prompt"]).toBe("login consent")
    });

    it("should stringify claims as a JSON object", () => {
        const parameters = stringifyParameters({
            claims: { userinfo: { email: { essential: true } } },
        });

        expect(parameters["claims"]).toBe(JSON.stringify({ userinfo: { email: { essential: true } } }))
    });

    it("should stringify primitive custom parameter values", () => {
        const parameters = stringifyFromUnknown({
            custom_string: "value",
            custom_number: 1,
            custom_boolean: false,
            custom_bigint: 2n,
        });

        expect(parameters["custom_string"]).toBe("value");
        expect(parameters["custom_number"]).toBe("1");
        expect(parameters["custom_boolean"]).toBe("false");
        expect(parameters["custom_bigint"]).toBe("2")
    });

    it("should ignore undefined, null and empty string values", () => {
        const parameters = stringifyFromUnknown({
            access_token: undefined,
            scope: null,
            client_id: "",
            redirect_uri: "https://example.com/callback",
        });

        expect(parameters).toEqual({
            redirect_uri: "https://example.com/callback",
        })
    });

    it("should return an empty object for an empty source", () => {
        expect(stringifyParameters()).toEqual({});
        expect(stringifyParameters({})).toEqual({})
    });

    it("should throw when a numeric parameter value is invalid", () => {
        expect(() => stringifyFromUnknown({ expires_in: "3600" })).toThrowError(
            'The parameter "expires_in" has an invalid type',
        );
        expect(() => stringifyFromUnknown({ max_age: Number.NaN })).toThrowError(
            'The parameter "max_age" has an invalid type',
        );
        expect(() => stringifyFromUnknown({ max_age: Number.POSITIVE_INFINITY })).toThrowError(
            'The parameter "max_age" has an invalid type',
        )
    });

    it("should throw when an array parameter value is invalid", () => {
        expect(() => stringifyFromUnknown({ scope: "openid profile" })).toThrowError(
            'The parameter "scope" has an invalid type',
        );
        expect(() => stringifyFromUnknown({ prompt: ["login", 1] })).toThrowError(
            'The parameter "prompt" has an invalid type',
        )
    });

    it("should throw when claims is not a JSON object", () => {
        expect(() => stringifyFromUnknown({ claims: JSON.stringify({ a: 1 }) })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => stringifyFromUnknown({ claims: [] })).toThrowError(
            'The parameter "claims" has an invalid type',
        )
    });

    it("should throw when the source is not an object", () => {
        expect(() => stringifyFromUnknown(null)).toThrowError(
            "The OAuth2 parameters source must be an object",
        );
        expect(() => stringifyFromUnknown([])).toThrowError(
            "The OAuth2 parameters source must be an object",
        );
        expect(() => stringifyFromUnknown("parameters")).toThrowError(
            "The OAuth2 parameters source must be an object",
        )
    });

    it("should attach the caller name to the error cause", () => {
        let sourceError: unknown;
        let typeError: unknown;

        try {
            stringifyFromUnknown(null)
        } catch (caught) {
            sourceError = caught
        }

        try {
            stringifyFromUnknown({ expires_in: "3600" })
        } catch (caught) {
            typeError = caught
        }

        expect((sourceError as Error).cause).toBe("oauth2 stringifyParameters");
        expect((typeError as Error).cause).toBe("oauth2 stringifyParameters")
    });

    it("should attach a custom function name to the error cause", () => {
        let error: unknown;

        try {
            stringifyFromUnknown({ max_age: "soon" }, "request")
        } catch (caught) {
            error = caught
        }

        expect((error as Error).cause).toBe("oauth2 stringifyParameters request")
    })
});
