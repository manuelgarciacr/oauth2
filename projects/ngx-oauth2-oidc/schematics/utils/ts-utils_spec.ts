/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { findImportLocalName, match } from "./ts-utils";
import { ts } from ".";

const source = (code: string) =>
    ts.createSourceFile("test.ts", code, ts.ScriptTarget.Latest, true);

describe("findImportLocalName", () => {
    it("finds a named import", () => {
        const sourceFile = source(`import { provideOAuth2 } from "ngx-oauth2-oidc";`);

        expect(findImportLocalName(sourceFile, "ngx-oauth2-oidc", "provideOAuth2")).toBe("provideOAuth2")
    });

    it("returns the local alias", () => {
        const sourceFile = source(`import { provideOAuth2 as auth } from "ngx-oauth2-oidc";`);

        expect(findImportLocalName(sourceFile, "ngx-oauth2-oidc", "provideOAuth2")).toBe("auth")
    });

    it("ignores other modules", () => {
        const sourceFile = source(`import { provideOAuth2 } from "other-lib";`);

        expect(findImportLocalName(sourceFile, "ngx-oauth2-oidc", "provideOAuth2")).toBeNull()
    });

    it("ignores other names", () => {
        const sourceFile = source(`import { provideHttpClient } from "ngx-oauth2-oidc";`);

        expect(findImportLocalName(sourceFile, "ngx-oauth2-oidc", "provideOAuth2")).toBeNull()
    });

    it("ignores default and namespace imports", () => {
        const sourceFile = source(
            `import Foo from "ngx-oauth2-oidc";
import * as ns from "ngx-oauth2-oidc";`
        );

        expect(findImportLocalName(sourceFile, "ngx-oauth2-oidc", "provideOAuth2")).toBeNull()
    });

    it("searches every import declaration of the module", () => {
        const sourceFile = source(
            `import { provideHttpClient } from "ngx-oauth2-oidc";
import { provideOAuth2 } from "ngx-oauth2-oidc";`
        );

        expect(findImportLocalName(sourceFile, "ngx-oauth2-oidc", "provideOAuth2")).toBe("provideOAuth2")
    })
})

describe("match", () => {
    it("matches an exact text", () => {
        expect(match("abc", "abc")).toBe(true)
    });

    it("matches wildcards at any position", () => {
        expect(match("src/auth.service.ts", "*.service.ts")).toBe(true);
        expect(match("src/auth.service.ts", "src/*.ts")).toBe(true);
        expect(match("src/auth.service.ts", "src/*auth*")).toBe(true)
    });

    it("anchors the first segment at the start", () => {
        expect(match("xabc", "abc")).toBe(false);
        expect(match("xabc", "*abc")).toBe(true)
    });

    it("rejects trailing text without a final wildcard", () => {
        expect(match("src/auth.ts", "src")).toBe(false);
        expect(match("src/auth.ts", "src*")).toBe(true)
    });

    it("honors case sensitivity", () => {
        expect(match("ABC", "abc")).toBe(false);
        expect(match("ABC", "abc", false)).toBe(true)
    });

    it("ignores spaces and handles an empty mask", () => {
        expect(match("abc", "a b c")).toBe(true);
        expect(match("anything", "")).toBe(true)
    })
})
