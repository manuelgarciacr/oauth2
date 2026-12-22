/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Callback types for merging validated OAuth2 data into the configuration
 */

import { IOAuth2CustomParameters, IOAuth2Metadata, IOAuth2Parameters } from "..";


/** Callback that validates and merges OAuth2 parameters into the configuration */
export type setParametersType = (parameters: IOAuth2CustomParameters, functionName: string) => IOAuth2Parameters;

/** Callback that validates and merges discovery metadata into the configuration */
export type setMetadataType = (metadata: Record<string, unknown>, functionName: string) => IOAuth2Metadata;
