/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import {
    Change,
    InsertChange,
    Rule,
    SchematicContext,
    SchematicsException,
    Tree,
    applyChangesToFile,
    findAppConfig,
    findBootstrapApplicationCall,
    findProvidersLiteral,
    getAppModulePath,
    getDecoratorMetadata,
    getMainFilePath,
    getMetadataField,
    getSourceFile,
    insertImport,
    isStandaloneApp,
    ts,
} from ".";

/**
 * Inserts a root provider into a project. Dispatches to the standalone or
 * NgModule implementation, which are fully independent from each other.
 * @param {string} project Project where the provider is inserted.
 * @param {string} provider Provider symbol, e.g. "provideOAuth2".
 * @param {string} module Package exporting the provider, e.g. "ngx-oauth2-oidc".
 * @param {object | null} options Optional provider options, serialized as JSON.
 * @returns {Rule} Rule performing the insertion.
 */
export const insertProvider = (
    project: string,
    provider: string,
    module: string,
    options?: object | null
): Rule => {
    return async (tree: Tree, context: SchematicContext) => {
        const mainFilePath = await getMainFilePath(tree, project);

        if (isStandaloneApp(tree, mainFilePath)) {
            insertStandaloneProvider(
                tree,
                context,
                mainFilePath,
                provider,
                module,
                options
            );
        } else {
            insertNgModuleProvider(
                tree,
                context,
                mainFilePath,
                provider,
                module,
                options
            );
        }
    };
};

/**
 * Inserts a provider into the application config of a standalone project.
 * @param {Tree} tree File tree of the project.
 * @param {SchematicContext} context Schematic context.
 * @param {string} mainFilePath Path to the main file.
 * @param {string} provider Provider symbol.
 * @param {string} module Package exporting the provider.
 * @param {object | null} options Optional provider options.
 * @returns {void}
 */
const insertStandaloneProvider = (
    tree: Tree,
    context: SchematicContext,
    mainFilePath: string,
    provider: string,
    module: string,
    options?: object | null
): void => {
    const bootstrapCall = findBootstrapApplicationCall(tree, mainFilePath);
    const appConfig = findAppConfig(bootstrapCall, tree, mainFilePath);

    if (!appConfig) {
        throw new SchematicsException(
            `❌  Unable to resolve the application config from "${mainFilePath}". ` +
                "Inline providers in bootstrapApplication are not supported yet."
        );
    }

    const { filePath, node } = appConfig;
    const providersLiteral = findProvidersLiteral(node);
    const elements: readonly ts.Expression[] = providersLiteral?.elements ?? [];
    const expression = `${provider}(${options ? JSON.stringify(options) : ""})`;
    const provided = elements.some(element =>
        element.getText().trim().startsWith(provider + "(")
    );

    if (provided) {
        context.logger.warn(`👁️  Provider already added: "${provider}"`);
        return;
    }

    const sourceFile = getSourceFile(tree, filePath);
    const changes: Change[] = [insertImport(sourceFile, filePath, provider, module)];

    if (providersLiteral) {
        changes.push(
            new InsertChange(
                filePath,
                providersLiteral.getStart() + 1,
                (elements.length ? ", " : "") + expression
            )
        );
    } else {
        const properties = node.properties;
        const hasTrailingComma = properties.hasTrailingComma;
        const position = properties.length
            ? properties[properties.length - 1].getEnd() + (hasTrailingComma ? 1 : 0)
            : node.getEnd() - 1;
        const text = properties.length
            ? `${hasTrailingComma ? "" : ","}\n  providers: [${expression}]`
            : `\n  providers: [${expression}]\n`;

        changes.push(new InsertChange(filePath, position, text));
    }

    applyChangesToFile(tree, filePath, changes);
};

/**
 * Inserts a provider into the NgModule metadata of a module based project.
 * @param {Tree} tree File tree of the project.
 * @param {SchematicContext} context Schematic context.
 * @param {string} mainFilePath Path to the main file.
 * @param {string} provider Provider symbol.
 * @param {string} module Package exporting the provider.
 * @param {object | null} options Optional provider options.
 * @returns {void}
 */
const insertNgModuleProvider = (
    tree: Tree,
    context: SchematicContext,
    mainFilePath: string,
    provider: string,
    module: string,
    options?: object | null
): void => {
    const modulePath = getAppModulePath(tree, mainFilePath);
    const sourceFile = getSourceFile(tree, modulePath);
    const metadata = getDecoratorMetadata(
        sourceFile,
        "NgModule",
        "@angular/core"
    ).find(ts.isObjectLiteralExpression);

    if (!metadata) {
        throw new SchematicsException(
            `❌  Unable to find the @NgModule decorator in "${modulePath}".`
        );
    }

    const expression = `${provider}(${options ? JSON.stringify(options) : ""})`;
    const providers = getMetadataField(metadata, "providers");
    const changes: Change[] = [];

    if (providers.length) {
        const assignment = providers[0];

        if (
            !ts.isPropertyAssignment(assignment) ||
            !ts.isArrayLiteralExpression(assignment.initializer)
        ) {
            throw new SchematicsException(
                `❌  Unsupported "providers" declaration in "${modulePath}": expected an array literal.`
            );
        }

        const elements = assignment.initializer.elements;
        const provided = elements.some(element =>
            element.getText().trim().startsWith(provider + "(")
        );

        if (provided) {
            context.logger.warn(`👁️  Provider already added: "${provider}"`);
            return;
        }

        changes.push(
            new InsertChange(
                modulePath,
                assignment.initializer.getStart() + 1,
                (elements.length ? ", " : "") + expression
            )
        );
    } else {
        const properties = metadata.properties;
        const hasTrailingComma = properties.hasTrailingComma;
        const position = properties.length
            ? properties[properties.length - 1].getEnd() + (hasTrailingComma ? 1 : 0)
            : metadata.getEnd() - 1;
        const text = properties.length
            ? `${hasTrailingComma ? "" : ","}\n  providers: [${expression}]`
            : `\n  providers: [${expression}]\n`;

        changes.push(new InsertChange(modulePath, position, text));
    }

    changes.push(insertImport(sourceFile, modulePath, provider, module));
    applyChangesToFile(tree, modulePath, changes);
};
