/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Common types
 */

export type authorizationGrantType = "code" | "implicit" | "hybrid" | "free";

/** Runtime value validator */
export type valueValidatorType = (value: unknown) => boolean;

export type jsonType =
    | boolean
    | string
    | number
    | null
    | jsonType[]
    | { [key: string]: jsonType };

export type parameterType = boolean | string | number | bigint | string[] | null | { [key: string]: jsonType };

export type payloadType = jsonType | Blob;

export type stringsObjectType = Record<string, string>;
export type urlType = string

