/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { getRouterModuleDeclarations } from "./utils";
import { ts } from ".";

const source = (code: string) =>
    ts.createSourceFile("test.ts", code, ts.ScriptTarget.Latest, true);

describe("getRouterModuleDeclarations", () => {
    it("returns RouterModule calls from NgModule imports", () => {
        const sourceFile = source(`
import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";

@NgModule({
    imports: [RouterModule.forRoot([])],
})
export class AppModule {}
`);

        const declarations = getRouterModuleDeclarations(sourceFile);

        expect(declarations.length).toBe(1);
        expect(declarations[0].getText()).toContain("RouterModule.forRoot")
    });

    it("ignores other call expressions", () => {
        const sourceFile = source(`
import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";

@NgModule({
    imports: [BrowserModule],
})
export class AppModule {}
`);

        expect(getRouterModuleDeclarations(sourceFile)).toEqual([])
    });

    it("ignores a non-array imports field", () => {
        const sourceFile = source(`
import { NgModule } from "@angular/core";

@NgModule({
    imports: someImports,
})
export class AppModule {}
`);

        expect(getRouterModuleDeclarations(sourceFile)).toEqual([])
    });

    it("returns no declarations when imports is missing", () => {
        const sourceFile = source(`
import { NgModule } from "@angular/core";

@NgModule({
    declarations: [],
})
export class AppModule {}
`);

        expect(getRouterModuleDeclarations(sourceFile)).toEqual([])
    });

    it("handles an empty imports array", () => {
        const sourceFile = source(`
import { NgModule } from "@angular/core";

@NgModule({
    imports: [],
})
export class AppModule {}
`);

        expect(getRouterModuleDeclarations(sourceFile)).toEqual([])
    });

    it("returns no declarations without an NgModule decorator", () => {
        const sourceFile = source(`
export class AppModule {}
`);

        expect(getRouterModuleDeclarations(sourceFile)).toEqual([])
    })
})
