/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for oauth2ConfigFactory
 */

import { oauth2ConfigFactory } from "./_oauth2ConfigFactory"

describe("oauth2ConfigFactory", () => {
    it("should build a default config for an empty config", () => {
        const expected = window.location.href.split("#")[0].split("?")[0]
        const cfg = oauth2ConfigFactory()

        expect(cfg.options).toEqual({});
        expect(cfg.metadata).toEqual({});
        expect(cfg.parameters?.redirect_uri).toBe(expected);
        expect(oauth2ConfigFactory({}).parameters?.redirect_uri).toBe(expected)
    })

    it("should treat null as an empty config", () => {
        expect(oauth2ConfigFactory(null).options).toEqual({})
    })

    it("should normalize section and option names to lowercase", () => {
        const cfg = oauth2ConfigFactory({
            OPTIONS: { TAG: "app", NO_DISCOVERY: true },
        } as any)

        expect(cfg.options).toEqual({ tag: "app", no_discovery: true })
    })

    it("should accept known sections and normalize their keys", () => {
        const cfg = oauth2ConfigFactory({
            options: { tag: "app" },
            metadata: { AUTHORIZATION_ENDPOINT: "https://idp.example.com/auth" },
            parameters: { CLIENT_ID: "client" },
            authorization: { prompt: "login" },
        } as any)

        expect(cfg.options).toEqual({ tag: "app" });
        expect(cfg.metadata).toEqual({ authorization_endpoint: "https://idp.example.com/auth" });
        expect(cfg.parameters?.client_id).toBe("client");
        expect((cfg as any).authorization).toEqual({ prompt: "login" })
    })

    it("should throw when a section is not an object", () => {
        let error: unknown

        try {
            oauth2ConfigFactory({ options: null } as any)
        } catch (caught) {
            error = caught
        }

        expect((error as Error).message).toBe(
            'Initial configuration section "options" is not an object.'
        );
        expect((error as Error).cause).toBe("oauth2 oauth2ConfigFactory")
    })

    it("should throw for an unknown section", () => {
        let error: unknown

        try {
            oauth2ConfigFactory({ foo: {} } as any)
        } catch (caught) {
            error = caught
        }

        expect((error as Error).message).toBe(
            'Unexpected initial configuration section "foo".'
        );
        expect((error as Error).cause).toBe("oauth2 oauth2ConfigFactory")
    })

    it("should throw for unknown options", () => {
        let error: unknown

        try {
            oauth2ConfigFactory({ options: { unknown_option: true } as any })
        } catch (caught) {
            error = caught
        }

        expect((error as Error).message).toBe(
            "Unexpected configuration options: unknown_option"
        );
        expect((error as Error).cause).toBe("oauth2 oauth2ConfigFactory")
    })

    it("should default redirect_uri from window.location", () => {
        const cfg = oauth2ConfigFactory({ options: {} });
        const expected = window.location.href.split("#")[0].split("?")[0]

        expect(cfg.parameters?.redirect_uri).toBe(expected)
    })

    it("should not overwrite redirect_uri when provided", () => {
        const cfg = oauth2ConfigFactory({
            parameters: { redirect_uri: "https://app.example.com/callback" } as any,
        })

        expect(cfg.parameters?.redirect_uri).toBe("https://app.example.com/callback")
    })

    it("should propagate parameter validation errors", () => {
        let error: unknown

        try {
            oauth2ConfigFactory({ parameters: { unknown: "value" } as any })
        } catch (caught) {
            error = caught
        }

        expect((error as Error).message).toBe('The parameter "unknown" does not exist');
        expect((error as Error).cause).toBe("oauth2 createParameters oauth2ConfigFactory")
    })

    it("should warn about unknown metadata fields but keep them", () => {
        const errorSpy = spyOn(console, "error")

        const cfg = oauth2ConfigFactory({
            metadata: { unknown_field: "value" } as any,
        })

        expect(errorSpy).toHaveBeenCalled();
        expect(errorSpy.calls.mostRecent().args[0]).toBe(
            'WARNING: Unexpected metadata field "unknown_field".'
        );
        expect(errorSpy.calls.mostRecent().args[1]).toEqual({
            cause: "oauth2 createMetadata oauth2ConfigFactory",
        });
        expect((cfg.metadata as any).unknown_field).toBe("value")
    })

    it("should not warn for known metadata fields", () => {
        const errorSpy = spyOn(console, "error")

        oauth2ConfigFactory({
            metadata: { authorization_endpoint: "https://idp.example.com/auth" },
        })

        expect(errorSpy).not.toHaveBeenCalled()
    })
})
