/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Builds a normalized OAuth2 configuration from an external config object:
 * lowercases section/key names, validates sections and options, and normalizes
 * parameters and metadata.
 */

import { IOAuth2Config, IOAuth2ConfigInput, IOAuth2CustomParameters, configSections, configurationOptions } from "../domain";
import { isObject, toLowerCaseProperties } from "../utils";
import { createMetadata, createParameters } from ".";

const cause = "oauth2 oauth2ConfigFactory";

/**
 * Normalizes and validates top-level configuration sections.
 * @param ioauth2Config The initial external configuration object
 * @returns Configuration object with normalized sections
 */
const normalizeSections = (ioauth2Config: IOAuth2ConfigInput): IOAuth2Config => {
    const cfg = <IOAuth2Config>{}
    const source = toLowerCaseProperties(ioauth2Config);

    for (const section of Object.keys(source)) {
        const key = section as keyof IOAuth2Config;
        const value = source[key];

        if (!isObject(value))
            throw new Error(
                `Initial configuration section "${section}" is not an object.`,
                { cause }
            );

        if (!(configSections as readonly string[]).includes(key))
            throw new Error(
                `Unexpected initial configuration section "${section}".`,
                { cause }
            );

        (cfg as unknown as Record<string, unknown>)[key] = toLowerCaseProperties(value)
    }

    return cfg
}

/**
 * Validates option names inside the options section.
 * @param options Configuration options
 */
const validateOptions = (options: NonNullable<IOAuth2Config["options"]>): void => {
    const unknown = Object.keys(options).filter(
        key => !(configurationOptions as readonly string[]).includes(key)
    );

    if (unknown.length)
        throw new Error(
            `Unexpected configuration options: ${unknown.join(", ")}`,
            { cause }
        )
}

/**
 * Builds validated parameters and applies defaults.
 * @param parameters Standard OAuth2 parameters
 * @returns Validated parameters
 */
const normalizeParameters = (parameters: IOAuth2Config["parameters"]) => {
    const normalized = createParameters(
        (parameters ?? {}) as unknown as IOAuth2CustomParameters,
        "oauth2ConfigFactory"
    );

    if (normalized.redirect_uri === undefined && typeof window !== "undefined")
        normalized.redirect_uri = window.location.href
            .split("#")[0]
            .split("?")[0]

    return normalized
}

/**
 * Builds validated metadata.
 * @param metadata Provider metadata
 * @returns Validated metadata
 */
const normalizeMetadata = (metadata: IOAuth2Config["metadata"]): IOAuth2Config["metadata"] =>
    createMetadata(
        (metadata ?? {}) as unknown as Record<string, unknown>,
        "oauth2ConfigFactory",
    )

/**
 * Builds a normalized OAuth2 configuration from an external config object.
 * @param ioauth2Config The initial external configuration object
 * @returns The internal configuration object
 */
export const oauth2ConfigFactory = (
    ioauth2Config: IOAuth2ConfigInput | null = {},
): IOAuth2Config => {
    const cfg = normalizeSections(ioauth2Config ?? {});

    cfg.options ??= {};
    validateOptions(cfg.options);

    cfg.parameters = normalizeParameters(cfg.parameters);

    cfg.metadata = normalizeMetadata(cfg.metadata);

    return cfg
}
