/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { SchematicTestRunner } from "@angular-devkit/schematics/testing";
import { join } from "path";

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
        workspaceOptions,
    );
    tree = await runner.runExternalSchematic(
        "@schematics/angular",
        "application",
        { ...appOptions, standalone },
        tree,
    );

    return tree;
};

const count = (text: string, needle: string) => text.split(needle).length - 1;

const expectProviders = (content: string, module: string) => {
    expect(count(content, "provideOAuth2(")).toBe(1);
    expect(count(content, "provideHttpClient(")).toBe(1);
    expect(content).toMatch(/from ['"]ngx-oauth2-oidc['"]/);
    expect(content).toMatch(new RegExp(`from ['"]${module}['"]`));
};

describe("providers schematic", () => {
    let runner: SchematicTestRunner;

    beforeEach(() => {
        runner = new SchematicTestRunner("schematics", collectionPath);
    });

    it("[standalone] adds provideOAuth2 and provideHttpClient", async () => {
        const appTree = await createApp(runner, true);
        const tree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            appTree,
        );
        const configContent = tree.readContent(
            "/projects/my-app/src/app/app.config.ts",
        )!;

        expectProviders(configContent, "@angular/common/http");
    });

    it("[NgModule] adds provideOAuth2 and provideHttpClient", async () => {
        const appTree = await createApp(runner, false);
        const tree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            appTree,
        );
        const moduleContent = tree.readContent(
            "/projects/my-app/src/app/app.module.ts",
        )!;

        expectProviders(moduleContent, "@angular/common/http");
    });

    it("[standalone] is idempotent", async () => {
        const appTree = await createApp(runner, true);
        const firstTree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            appTree,
        );
        const tree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            firstTree,
        );
        const configContent = tree.readContent(
            "/projects/my-app/src/app/app.config.ts",
        )!;

        expectProviders(configContent, "@angular/common/http");
    });

    it("[NgModule] is idempotent", async () => {
        const appTree = await createApp(runner, false);
        const firstTree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            appTree,
        );
        const tree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            firstTree,
        );
        const moduleContent = tree.readContent(
            "/projects/my-app/src/app/app.module.ts",
        )!;

        expectProviders(moduleContent, "@angular/common/http");
    });

    it("[standalone] skips an already present provider", async () => {
        const appTree = await createApp(runner, true);
        const configPath = "/projects/my-app/src/app/app.config.ts";
        appTree.overwrite(
            configPath,
            `import { ApplicationConfig } from "@angular/core";
import { provideHttpClient } from "@angular/common/http";

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient()]
};
`,
        );

        const tree = await runner.runSchematic(
            "providers",
            { project: "my-app" },
            appTree,
        );
        const configContent = tree.readContent(configPath)!;

        expectProviders(configContent, "@angular/common/http");
    });

    it("rejects an unknown project", async () => {
        const appTree = await createApp(runner, true);

        await expectAsync(
            runner.runSchematic("providers", { project: "nope" }, appTree)
        ).toBeRejectedWithError(/Unable to find project/);
    });

    it("rejects a library project", async () => {
        let appTree = await createApp(runner, true);
        appTree = await runner.runExternalSchematic(
            "@schematics/angular",
            "library",
            { name: "my-lib" },
            appTree
        );

        await expectAsync(
            runner.runSchematic("providers", { project: "my-lib" }, appTree)
        ).toBeRejectedWithError(/not an application/);
    });

    it("rejects several projects when --project is omitted", async () => {
        let appTree = await createApp(runner, true);
        appTree = await runner.runExternalSchematic(
            "@schematics/angular",
            "library",
            { name: "my-lib" },
            appTree
        );

        await expectAsync(
            runner.runSchematic("providers", {}, appTree)
        ).toBeRejectedWithError(/Multiple projects found/);
    });

    it("auto-selects the only project", async () => {
        const appTree = await createApp(runner, true);
        const tree = await runner.runSchematic("providers", {}, appTree);
        const configContent = tree.readContent(
            "/projects/my-app/src/app/app.config.ts"
        )!;

        expectProviders(configContent, "@angular/common/http");
    });
});
