/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 */

import {
    Rule,
    SchematicContext,
    SchematicsException,
    Tree,
    chain,
} from "@angular-devkit/schematics";
import { insertProvider } from "../utils/providers";
import { readWorkspace } from "@schematics/angular/utility";
import { Schema } from "./schema";

const GREEN = "\x1b[92m";
const RESET = "\x1b[0m";

export default function(options: Schema): Rule {
    return async (tree: Tree, context: SchematicContext) => {
        const workspace = await readWorkspace(tree);
        const projects = [...workspace.projects.keys()];
        const projectName =
            options.project ??
            (workspace.projects.size === 1 ? projects[0] : "");
        const project = workspace.projects.get(projectName);

        // Checking that a project was resolved
        if (!projectName) {
            throw new SchematicsException(
                projects.length
                    ? `❌  Multiple projects found: ${projects.join(", ")}. ` +
                          `Specify one with --project <name>.`
                    : `❌  No projects found in the workspace.`
            );
        }

        // Checking that project exists
        if (!project) {
            throw new SchematicsException(
                `❌  Unable to find project '${projectName}' in the workspace`
            );
        }

        if (project.extensions["projectType"] !== "application") {
            throw new SchematicsException(
                `❌  Project "${projectName}" is a ${project.extensions["projectType"] ?? "unknown"}, not an application. ` +
                    `Use --project <application> to target an application.`
            );
        }

        if (!project.targets?.has("build")) {
            throw new SchematicsException(
                `❌  Project "${projectName}" has no "build" target. ` +
                    `It might be a library. Use --project <application> to target an application.`
            );
        }

        return chain([
            insertProvider(projectName, "provideOAuth2", "ngx-oauth2-oidc", {}),
            insertProvider(projectName, "provideHttpClient", "@angular/common/http"),
            () =>
                context.logger.info(
                    `${GREEN}🆗  Providers added successfully\n${RESET}`
                ),
        ]);
    };
}
