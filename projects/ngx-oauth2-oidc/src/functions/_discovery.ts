/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Requests the OpenID Connect discovery document and stores the metadata
 */

import { HttpClient } from "@angular/common/http";
import { IOAuth2Config, IOAuth2CustomParameters, IOAuth2Metadata, discoveryParameters, payloadType, setMetadataType, stringsObjectType } from "../domain";
import { mountUrl, parseMetadata, request } from ".";
import { setDataType } from "./_request";

/**
 * Requests the discovery endpoint and merges the validated metadata into the configuration.
 * @param httpClient HttpClient object
 * @param config Configuration object saved in memory
 * @param setMetadata Callback that validates and merges metadata into the configuration
 * @param customParameters Custom parameters for the request
 * @param url Custom endpoint URL
 * @returns Promise with the validated discovery metadata
 * @throws If no discovery URL can be resolved
 */
export const discovery = async (
    httpClient: HttpClient,
    config: IOAuth2Config,
    setMetadata: setMetadataType,
    customParameters: IOAuth2CustomParameters = {},
    url?: string,
): Promise<IOAuth2Metadata> => {
    const discoveryEndpoint = config.options?.discovery_endpoint;
    const suffix = ".well-known/openid-configuration";
    const issuer = config.metadata?.issuer ?? config.parameters?.iss ?? "";
    const parameters = config.parameters?.filter(discoveryParameters, customParameters);
    const endpointUrl = url ?? discoveryEndpoint ?? (issuer ? mountUrl(issuer, "https", suffix) : undefined);

    if (!endpointUrl)
        throw new Error(
            "The value of the 'url' method parameter or the 'discovery_endpoint' configuration option or the 'issuer' metadata field or the 'iss' standard parameter is missing.",
            { cause: "oauth2 discovery" }
        );

    const setData: setDataType = (source: payloadType, functionName: string) =>
        setMetadata(parseMetadata(source as stringsObjectType, functionName), functionName);

    return await request(
        httpClient,
        config.options ?? {},
        setData,
        "GET",
        endpointUrl,
        parameters,
        "discovery",
    ) as IOAuth2Metadata
}
