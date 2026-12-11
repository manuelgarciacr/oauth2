/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Common types
 */

export type authorizationGrantType = "code" | "implicit" | "hybrid" | "free";
export type parameterType = boolean | string | number | bigint | string[] | null;

type jsonObjectType =
    | boolean
    | string
    | number
    | bigint
    | object
    | null
    | jsonObjectType[]
    | { [key: string]: jsonObjectType };

export type payloadType = jsonObjectType | Blob;

export type stringsObjectType = Record<string, string>;
export type urlType = string

