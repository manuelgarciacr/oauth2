/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for OAuth2 parameter validation, filter behavior and endpoint
 * parameter-name lists
 */

import { IOAuth2CustomParameters, IOAuth2Parameters } from "../domain";
import {
    authorizationParameters,
    revocationParameters,
    tokenParameters,
    verifyTokenParameters,
} from "../domain/model/IOAuth2Parameters";
import { createParameters, parametersKeys } from "./_createParameters";

/** Calls createParameters with an invalid runtime source without type errors */
const createFromUnknown = (source: unknown) =>
    createParameters(source as IOAuth2CustomParameters);

/** Returns only enumerable properties, excluding the filter method */
const enumerableParameters = (
    parameters: IOAuth2Parameters,
): Record<string, unknown> => ({ ...parameters });

describe("createParameters", () => {
    it("should create a new object with valid parameters", () => {
        const source = {
            access_token: "access-token",
            code_challenge_method: "S256" as const,
            prompt: ["login", "consent"] as ("login" | "consent")[],
            redirect_uri: "https://example.com/callback",
            response_type: ["code"],
            token: "refresh-token-value",
            token_type_hint: "refresh_token" as const,
        }

        const parameters = createParameters(source);

        expect(enumerableParameters(parameters)).toEqual(source);
        expect(parameters as unknown).not.toBe(source);
        expect(parameters.filter).toEqual(jasmine.any(Function))
    });

    it("should return an empty object for an empty source", () => {
        expect(enumerableParameters(createParameters())).toEqual({});
        expect(enumerableParameters(createParameters({}))).toEqual({})
    });

    it("should ignore undefined and null properties", () => {
        const parameters = createFromUnknown({
            access_token: undefined,
            redirect_uri: null,
        });

        expect(enumerableParameters(parameters)).toEqual({})
    });

    it("should accept any ace_profile value", () => {
        const aceProfile = { any: ["value"] }
        const parameters = createFromUnknown({ ace_profile: aceProfile });

        expect(parameters.ace_profile).toBe(aceProfile)
    });

    it("should accept numeric, array and enumerated parameter types", () => {
        const source = {
            expires_in: 3600,
            scope: ["openid", "profile"],
            response_mode: "query" as const,
            display: "popup" as const,
            token_type_hint: "access_token" as const,
        }

        expect(enumerableParameters(createParameters(source))).toEqual(source)
    });

    it("should accept claims as a JSON object", () => {
        const claims = { id_token: { name: { essential: true } } }
        const parameters = createParameters({ claims });

        expect(parameters.claims).toEqual(claims)
    });

    it("should reject claims that are not JSON objects", () => {
        expect(() => createFromUnknown({ claims: '{"a":1}' })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => createFromUnknown({ claims: "not json" })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => createFromUnknown({ claims: 123 })).toThrowError(
            'The parameter "claims" has an invalid type',
        );
        expect(() => createFromUnknown({ claims: [] })).toThrowError(
            'The parameter "claims" has an invalid type',
        )
    });

    it("should throw when a property does not exist", () => {
        expect(() => createFromUnknown({ unknown: "value" })).toThrowError(
            'The parameter "unknown" does not exist',
        )
    });

    it("should reject filter as a source parameter", () => {
        expect(() => createFromUnknown({ filter: "value" })).toThrowError(
            'The parameter "filter" does not exist',
        )
    });

    it("should attach a cause to unknown property errors", () => {
        let error: unknown;

        try {
            createFromUnknown({ unknown: "value" })
        } catch (caught) {
            error = caught
        }

        expect((error as Error).cause).toBe("oauth2 createParameters")
    });

    it("should throw when a property has an invalid type", () => {
        expect(() => createFromUnknown({ access_token: 123 })).toThrowError(
            'The parameter "access_token" has an invalid type',
        );
        expect(() => createFromUnknown({ token: 123 })).toThrowError(
            'The parameter "token" has an invalid type',
        );
        expect(() =>
            createFromUnknown({ code_challenge_method: "sha256" }),
        ).toThrowError(
            'The parameter "code_challenge_method" has an invalid type',
        );
        expect(() => createFromUnknown({ redirect_uri: 42 })).toThrowError(
            'The parameter "redirect_uri" has an invalid type',
        );
        expect(() =>
            createFromUnknown({ response_type: ["code", 42] }),
        ).toThrowError(
            'The parameter "response_type" has an invalid type',
        );
        expect(() => createFromUnknown({ expires_in: "3600" })).toThrowError(
            'The parameter "expires_in" has an invalid type',
        );
        expect(() =>
            createFromUnknown({ scope: ["openid", 1] }),
        ).toThrowError('The parameter "scope" has an invalid type');
        expect(() =>
            createFromUnknown({ response_mode: "form_post" }),
        ).toThrowError('The parameter "response_mode" has an invalid type');
        expect(() => createFromUnknown({ display: "desktop" })).toThrowError(
            'The parameter "display" has an invalid type',
        );
        expect(() =>
            createFromUnknown({ token_type_hint: "invalid" }),
        ).toThrowError('The parameter "token_type_hint" has an invalid type')
    });

    it("should reject invalid prompt values", () => {
        expect(() =>
            createFromUnknown({ prompt: ["none", "login"] }),
        ).toThrowError('The parameter "prompt" has an invalid type');
        expect(() => createFromUnknown({ prompt: ["invalid"] })).toThrowError(
            'The parameter "prompt" has an invalid type',
        );
        expect(() => createFromUnknown({ prompt: "login" })).toThrowError(
            'The parameter "prompt" has an invalid type',
        )
    });

    it("should throw when the source is not an object", () => {
        expect(() => createFromUnknown(null)).toThrowError(
            "The OAuth2 parameters source must be an object",
        );
        expect(() => createFromUnknown([])).toThrowError(
            "The OAuth2 parameters source must be an object",
        );
        expect(() => createFromUnknown("parameters")).toThrowError(
            "The OAuth2 parameters source must be an object",
        )
    })
});

describe("filter", () => {
    const parameters = createParameters({
        access_token: "token",
        client_id: "client",
        state: "state",
    });

    it("should return only the requested standard parameters", () => {
        expect(parameters.filter(["access_token", "client_id"])).toEqual({
            access_token: "token",
            client_id: "client",
        })
    });

    it("should merge custom parameters and overwrite standard ones", () => {
        expect(parameters.filter(["access_token"], {
            access_token: "override",
            custom: "value",
        })).toEqual({
            access_token: "override",
            custom: "value",
        })
    });

    it("should ignore undefined custom parameters", () => {
        expect(parameters.filter(["access_token"], {
            custom: undefined,
        })).toEqual({
            access_token: "token",
        })
    });

    it("should remove a selected parameter when a custom parameter is undefined", () => {
        expect(parameters.filter(["access_token", "client_id"], {
            access_token: undefined,
        })).toEqual({
            client_id: "client",
        })
    });

    it("should not be enumerable", () => {
        expect(Object.keys(parameters)).not.toContain("filter");
        expect(parameters.filter).toEqual(jasmine.any(Function))
    });

    it("should filter revocation parameters aligned with RFC 7009", () => {
        const revocation = createParameters({
            token: "refresh-token-value",
            token_type_hint: "refresh_token",
            client_id: "client",
        });

        expect(revocation.filter(revocationParameters)).toEqual({
            token: "refresh-token-value",
            token_type_hint: "refresh_token",
        })
    })
});

describe("parametersKeys", () => {
    it("should expose the configured parameter names", () => {
        expect(parametersKeys).toContain("access_token");
        expect(parametersKeys).toContain("expires_in");
        expect(parametersKeys).toContain("response_type");
        expect(parametersKeys).toContain("scope");
        expect(parametersKeys).toContain("token");
        expect(new Set(parametersKeys).size).toBe(parametersKeys.length)
    });

    it("should not include the filter method", () => {
        expect(parametersKeys as readonly string[]).not.toContain("filter")
    })
});

describe("endpoint parameter lists", () => {
    it("should contain only known OAuth2 parameters", () => {
        const lists = [
            authorizationParameters,
            tokenParameters,
            verifyTokenParameters,
            revocationParameters,
        ];

        for (const list of lists) {
            expect(new Set(list).size).toBe(list.length);
            for (const key of list) {
                expect(parametersKeys as readonly string[]).toContain(key)
            }
        }
    });

    it("should align revocation parameters with RFC 7009", () => {
        expect(revocationParameters).toEqual(["token", "token_type_hint"]);
        expect(revocationParameters as readonly string[]).not.toContain("access_token");
        expect(revocationParameters as readonly string[]).not.toContain("refresh_token")
    })
})
