/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Domain barrel
 */

export { type IOAuth2Config, configSections } from "./model/IOAuth2Config";
export type { IOAuth2ConfigInput, IOAuth2ParametersData } from "./model/IOAuth2ConfigInput";
export type { IOAuth2CustomParameters } from "./model/IOAuth2CustomParameters";
export { type IOAuth2Metadata, metadataFields } from "./model/IOAuth2Metadata";
export type { IOAuth2Methods } from "./model/IOAuth2Methods";
export { type IOAuth2Options, configurationOptions } from "./model/IOAuth2Options";
export {
  type IOAuth2Parameters,
  authorizationParameters,
  discoveryParameters,
  revocationParameters,
  tokenParameters,
  verifyTokenParameters,
} from "./model/IOAuth2Parameters";
export type { setMetadataType, setParametersType } from "./model/callbacks";
export type { authorizationGrantType, jsonType, parameterType, payloadType, stringsObjectType, urlType, valueValidatorType } from "./model/types"

