/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import { findValueFromVariableName, getSourceFile, getSources, resolveValueFromIdentifier } from "./ng-utils";
import { join, readWorkspace, SchematicTestRunner, ts } from ".";

const collectionPath = join(__dirname, "../collection.json");

const workspaceOptions = {
    name: "test-ws",
    newProjectRoot: "projects",
    version: "17.0.0",
}

const appOptions = {
    name: "my-app",
    inlineStyle: false,
    inlineTemplate: false,
    routing: false,
    style: "css",
    skipTests: false,
    skipPackageJson: false,
}

const createApp = async (runner: SchematicTestRunner) => {
    let tree = await runner.runExternalSchematic(
        "@schematics/angular",
        "workspace",
        workspaceOptions
    );
    tree = await runner.runExternalSchematic(
        "@schematics/angular",
        "application",
        { ...appOptions, standalone: true },
        tree
    );

    return tree
}

describe("getSources", () => {
    let runner: SchematicTestRunner;

    beforeEach(() => {
        runner = new SchematicTestRunner("schematics", collectionPath)
    });

    it("returns only TypeScript sources", async () => {
        const appTree = await createApp(runner);
        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const sources = getSources(appTree, project);

        expect(sources.length).toBeGreaterThan(0);
        expect(sources.every(source => source.fileName.endsWith(".ts"))).toBe(true)
    });

    it("ignores non TypeScript files", async () => {
        const appTree = await createApp(runner);
        appTree.create("/projects/my-app/src/app/notes.html", "<p></p>");
        appTree.create("/projects/my-app/src/app/notes.txt", "notes");
        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const names = getSources(appTree, project).map(source => source.fileName);

        expect(names.some(name => name.endsWith("notes.html"))).toBe(false);
        expect(names.some(name => name.endsWith("notes.txt"))).toBe(false)
    });

    it("ignores files from other projects", async () => {
        let appTree = await createApp(runner);
        appTree = await runner.runExternalSchematic(
            "@schematics/angular",
            "library",
            { name: "my-lib" },
            appTree
        );
        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const sources = getSources(appTree, project);

        expect(sources.some(source => source.fileName.includes("my-lib"))).toBe(false)
    });

    it("falls back to a case-insensitive match", async () => {
        const appTree = await createApp(runner);
        const projectRoot = "/projects/my-app/";
        const tsFiles = appTree.files.filter(
            file => file.startsWith(projectRoot) && file.endsWith(".ts")
        );

        for (const file of tsFiles) {
            const content = appTree.readText(file);

            appTree.delete(file);
            appTree.create(file.replace(/\.ts$/, ".TS"), content)
        }

        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const sources = getSources(appTree, project);

        expect(sources.length).toBe(tsFiles.length);
        expect(sources.every(source => source.fileName.endsWith(".TS"))).toBe(true)
    })
});

describe("findValueFromVariableName", () => {
    const source = (code: string) =>
        ts.createSourceFile("test.ts", code, ts.ScriptTarget.Latest, true);

    it("returns literal, object and array initializers", () => {
        const sourceFile = source(`
const text = "value";
const config = { clientId: "abc" };
const list = [1, 2];
`);

        expect(findValueFromVariableName(sourceFile, "text")).toBeDefined();
        expect(findValueFromVariableName(sourceFile, "config")).toBeDefined();
        expect(findValueFromVariableName(sourceFile, "list")).toBeDefined()
    });

    it("returns null for an unknown variable", () => {
        const sourceFile = source(`const config = {};`);

        expect(findValueFromVariableName(sourceFile, "other")).toBeNull()
    });

    it("returns null for a non config initializer", () => {
        const sourceFile = source(`const config = provideOAuth2();`);

        expect(findValueFromVariableName(sourceFile, "config")).toBeNull()
    });

    it("searches every declaration of a variable statement", () => {
        const sourceFile = source(`const other = 1, config = {};`);

        expect(findValueFromVariableName(sourceFile, "config")).toBeDefined()
    })
});

describe("getSourceFile", () => {
    let runner: SchematicTestRunner;

    beforeEach(() => {
        runner = new SchematicTestRunner("schematics", collectionPath)
    });

    it("parses a TypeScript file", async () => {
        const appTree = await createApp(runner);
        const source = getSourceFile(
            appTree,
            "/projects/my-app/src/main.ts"
        );

        expect(source.fileName).toContain("main.ts");
        expect(source.statements.length).toBeGreaterThan(0)
    });

    it("parses a JSON file as JSON", async () => {
        const appTree = await createApp(runner);
        appTree.create("/data.json", `{"name":"test"}`);
        const source = getSourceFile(appTree, "/data.json");
        const statement = source.statements[0];

        expect(source.statements.length).toBe(1);
        expect(ts.isExpressionStatement(statement)).toBe(true);
        expect(
            ts.isObjectLiteralExpression(
                (statement as ts.ExpressionStatement).expression
            )
        ).toBe(true)
    })
});

describe("getSources", () => {
    let runner: SchematicTestRunner;

    beforeEach(() => {
        runner = new SchematicTestRunner("schematics", collectionPath)
    });

    it("returns only TypeScript sources", async () => {
        const appTree = await createApp(runner);
        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const sources = getSources(appTree, project);

        expect(sources.length).toBeGreaterThan(0);
        expect(sources.every(source => source.fileName.endsWith(".ts"))).toBe(true)
    });

    it("ignores non TypeScript files", async () => {
        const appTree = await createApp(runner);
        appTree.create("/projects/my-app/src/app/notes.html", "<p></p>");
        appTree.create("/projects/my-app/src/app/notes.txt", "notes");
        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const names = getSources(appTree, project).map(source => source.fileName);

        expect(names.some(name => name.endsWith("notes.html"))).toBe(false);
        expect(names.some(name => name.endsWith("notes.txt"))).toBe(false)
    });

    it("ignores files from other projects", async () => {
        let appTree = await createApp(runner);
        appTree = await runner.runExternalSchematic(
            "@schematics/angular",
            "library",
            { name: "my-lib" },
            appTree
        );
        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const sources = getSources(appTree, project);

        expect(sources.some(source => source.fileName.includes("my-lib"))).toBe(false)
    });

    it("falls back to a case-insensitive match", async () => {
        const appTree = await createApp(runner);
        const projectRoot = "/projects/my-app/";
        const tsFiles = appTree.files.filter(
            file => file.startsWith(projectRoot) && file.endsWith(".ts")
        );

        for (const file of tsFiles) {
            const content = appTree.readText(file);

            appTree.delete(file);
            appTree.create(file.replace(/\.ts$/, ".TS"), content)
        }

        const project = (await readWorkspace(appTree)).projects.get("my-app")!;
        const sources = getSources(appTree, project);

        expect(sources.length).toBe(tsFiles.length);
        expect(sources.every(source => source.fileName.endsWith(".TS"))).toBe(true)
    });

    it("returns no sources when the project has no TypeScript files", async () => {
        const appTree = await createApp(runner);
        const projectRoot = "/projects/my-app/";

        for (const file of appTree.files.filter(file => file.startsWith(projectRoot))) {
            appTree.delete(file)
        }

        const project = (await readWorkspace(appTree)).projects.get("my-app")!;

        expect(getSources(appTree, project)).toEqual([])
    })
});

describe("resolveValueFromIdentifier", () => {
    const parse = (code: string) =>
        ts.createSourceFile("main.ts", code, ts.ScriptTarget.Latest, true);

    const findInitializerIdentifier = (
        sourceFile: ts.SourceFile
    ): ts.Identifier | undefined => {
        for (const statement of sourceFile.statements) {
            if (!ts.isVariableStatement(statement)) {
                continue
            }

            for (const declaration of statement.declarationList.declarations) {
                if (
                    declaration.initializer &&
                    ts.isIdentifier(declaration.initializer)
                ) {
                    return declaration.initializer
                }
            }
        }
    };

    let runner: SchematicTestRunner;

    beforeEach(() => {
        runner = new SchematicTestRunner("schematics", collectionPath)
    });

    it("resolves a value from a relative import", async () => {
        const appTree = await createApp(runner);
        appTree.create(
            "/projects/my-app/src/app/config.ts",
            `export const config = { a: 1 };`
        );
        const identifier = findInitializerIdentifier(
            parse(`import { config } from "./config";
const value = config;`)
        )!;
        const resolved = resolveValueFromIdentifier(
            appTree,
            "/projects/my-app/src/app/main.ts",
            identifier
        );

        expect(resolved).not.toBeNull();
        expect(resolved!.filePath).toBe("/projects/my-app/src/app/config.ts");
        expect(ts.isObjectLiteralExpression(resolved!.node)).toBe(true)
    });

    it("resolves an aliased import", async () => {
        const appTree = await createApp(runner);
        appTree.create(
            "/projects/my-app/src/app/config.ts",
            `export const config = { a: 1 };`
        );
        const identifier = findInitializerIdentifier(
            parse(`import { config as settings } from "./config";
const value = settings;`)
        )!;
        const resolved = resolveValueFromIdentifier(
            appTree,
            "/projects/my-app/src/app/main.ts",
            identifier
        );

        expect(resolved).not.toBeNull();
        expect(resolved!.filePath).toBe("/projects/my-app/src/app/config.ts")
    });

    it("ignores non relative imports", async () => {
        const appTree = await createApp(runner);
        const identifier = findInitializerIdentifier(
            parse(`import { config } from "ngx-oauth2-oidc";
const value = config;`)
        )!;
        const resolved = resolveValueFromIdentifier(
            appTree,
            "/projects/my-app/src/app/main.ts",
            identifier
        );

        expect(resolved).toBeNull()
    });

    it("falls back to a variable in the same file", async () => {
        const appTree = await createApp(runner);
        const fileName = "/projects/my-app/src/app/main.ts";
        const identifier = findInitializerIdentifier(
            parse(`const local = [1, 2];
const value = local;`)
        )!;
        const resolved = resolveValueFromIdentifier(
            appTree,
            fileName,
            identifier
        );

        expect(resolved).not.toBeNull();
        expect(resolved!.filePath).toBe(fileName);
        expect(ts.isArrayLiteralExpression(resolved!.node)).toBe(true)
    });

    it("returns null for an unknown identifier", async () => {
        const appTree = await createApp(runner);
        const identifier = findInitializerIdentifier(
            parse(`const value = missing;`)
        )!;
        const resolved = resolveValueFromIdentifier(
            appTree,
            "/projects/my-app/src/app/main.ts",
            identifier
        );

        expect(resolved).toBeNull()
    })
})
