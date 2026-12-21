/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Input configuration accepted by provideOAuth2(). The service normalizes it
 * into IOAuth2Config.
 */

import { IOAuth2Metadata, IOAuth2Options, IOAuth2Parameters } from "..";
import { IOAuth2Methods } from "./IOAuth2Methods";

export type IOAuth2ParametersData = Omit<IOAuth2Parameters, "filter">;

export interface IOAuth2ConfigInput extends IOAuth2Methods {
    options?: IOAuth2Options,
    metadata?: IOAuth2Metadata,
    parameters?: IOAuth2ParametersData,
}
