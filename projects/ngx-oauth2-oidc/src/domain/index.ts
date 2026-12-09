/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Domain barrel
 */

export type { IOAuth2Config } from "./model/IOAuth2Config";
export type { IOAuth2CustomParameters } from "./model/IOAuth2CustomParameters";
export type { IOAuth2Metadata } from "./model/IOAuth2Metadata";
export type { IOAuth2Methods } from "./model/IOAuth2Methods";
export type { IOAuth2Options } from "./model/IOAuth2Options";
export {
  type IOAuth2Parameters,
  authorizationParameters,
  revocationParameters,
  tokenParameters,
  verifyTokenParameters,
} from "./model/IOAuth2Parameters";
export type { authorizationGrantType, parameterType, urlType } from "./model/types";

