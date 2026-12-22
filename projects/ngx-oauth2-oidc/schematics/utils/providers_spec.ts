/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { Tree } from "@angular-devkit/schematics";
import { SchematicTestRunner } from "@angular-devkit/schematics/testing";
import { join } from "path";
import { insertProvider } from "./providers";

const collectionPath = join(__dirname, "../collection.json");

const workspaceOptions = {
    name: "test-ws",
    newProjectRoot: "projects",
    version: "17.0.0",
};

const appOptions = {
    name: "my-app",
    inlineStyle: false,
    inlineTemplate: false,
    routing: false,
    style: "css",
    skipTests: false,
    skipPackageJson: false,
};

const createApp = async (runner: SchematicTestRunner, standalone: boolean) => {
    let tree = await runner.runExternalSchematic(
        "@schematics/angular",
        "workspace",
        workspaceOptions
    );
    tree = await runner.runExternalSchematic(
        "@schematics/angular",
        "application",
        { ...appOptions, standalone },
        tree
    );

    return tree;
};

const runProvider = (
    runner: SchematicTestRunner,
    tree: Tree,
    provider: string,
    module: string,
    options?: object | null
): Promise<Tree> =>
    new Promise<Tree>((resolve, reject) => {
        runner
            .callRule(insertProvider("my-app", provider, module, options), tree)
            .subscribe({ next: resolve, error: reject });
    });

const count = (text: string, needle: string) => text.split(needle).length - 1;

describe("insertProvider", () => {
    let runner: SchematicTestRunner;

    beforeEach(() => {
        runner = new SchematicTestRunner("schematics", collectionPath);
    });

    it("[standalone] inserts into an existing providers array", async () => {
        const appTree = await createApp(runner, true);
        const tree = await runProvider(
            runner,
            appTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const content = tree.readText(
            "/projects/my-app/src/app/app.config.ts"
        )!;

        expect(count(content, "provideOAuth2(")).toBe(1);
        expect(content).toMatch(/from ['"]ngx-oauth2-oidc['"]/);
    });

    it("[standalone] creates the providers property when missing", async () => {
        const appTree = await createApp(runner, true);
        const configPath = "/projects/my-app/src/app/app.config.ts";
        appTree.overwrite(
            configPath,
            `import { ApplicationConfig } from "@angular/core";

export const appConfig: ApplicationConfig = {};
`
        );

        const tree = await runProvider(
            runner,
            appTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const content = tree.readText(configPath)!;

        expect(content).toContain("providers: [provideOAuth2({})]");
        expect(content).toMatch(/from ['"]ngx-oauth2-oidc['"]/);
    });

    it("[standalone] does not duplicate an existing provider", async () => {
        const appTree = await createApp(runner, true);
        const firstTree = await runProvider(
            runner,
            appTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const tree = await runProvider(
            runner,
            firstTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const content = tree.readText(
            "/projects/my-app/src/app/app.config.ts"
        )!;

        expect(count(content, "provideOAuth2(")).toBe(1);
    });

    it("[NgModule] inserts into the NgModule providers", async () => {
        const appTree = await createApp(runner, false);
        const tree = await runProvider(
            runner,
            appTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const content = tree.readText(
            "/projects/my-app/src/app/app.module.ts"
        )!;

        expect(count(content, "provideOAuth2(")).toBe(1);
        expect(content).toMatch(/from ['"]ngx-oauth2-oidc['"]/);
    });

    it("[NgModule] does not duplicate an existing provider", async () => {
        const appTree = await createApp(runner, false);
        const firstTree = await runProvider(
            runner,
            appTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const tree = await runProvider(
            runner,
            firstTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            {}
        );
        const content = tree.readText(
            "/projects/my-app/src/app/app.module.ts"
        )!;

        expect(count(content, "provideOAuth2(")).toBe(1);
    });

    it("[standalone] serializes provider options", async () => {
        const appTree = await createApp(runner, true);
        const tree = await runProvider(
            runner,
            appTree,
            "provideOAuth2",
            "ngx-oauth2-oidc",
            { clientId: "abc" }
        );
        const content = tree.readText(
            "/projects/my-app/src/app/app.config.ts"
        )!;

        expect(content).toContain('provideOAuth2({"clientId":"abc"})');
    });
});
