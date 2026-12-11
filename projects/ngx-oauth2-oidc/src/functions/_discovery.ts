/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Requests the provider discovery document and stores the resulting metadata.
 */

import { HttpClient } from "@angular/common/http";
import { IOAuth2CustomParameters, IOAuth2Metadata } from "../domain";
import { request } from "./_request";

/**
 * Requests the discovery endpoint and stores the resulting metadata.
 * @param httpClient Angular HTTP client used to perform the request
 * @param setParameters Merges validated parameters into the current configuration
 * @param customParameters Custom parameters for the request
 * @param url Optional discovery endpoint URL override
 * @returns Promise with the discovery metadata
 */
export const discovery = async (
    httpClient: HttpClient,
    setParameters: (parameters: IOAuth2CustomParameters) => void,
    customParameters: IOAuth2CustomParameters = {},
    url?: string,
): Promise<IOAuth2Metadata> => {
    return request(httpClient, setParameters, customParameters, url)
}
