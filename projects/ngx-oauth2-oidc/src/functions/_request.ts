/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Requests to OAuth2 endpoints through navigation or the Angular HttpClient
 */

import { HttpClient, HttpHeaders, HttpParams, HttpRequest } from "@angular/common/http";
import { Observable, lastValueFrom, map } from "rxjs";
import {
    IOAuth2CustomParameters,
    IOAuth2Metadata,
    IOAuth2Methods,
    IOAuth2Options,
    IOAuth2Parameters,
    payloadType,
    stringsObjectType,
} from "../domain";
import { parseMetadata, parseParameters, stringifyParameters } from ".";

/** Supported request methods; "HREF" navigates instead of calling HttpClient */
type requestMethodType = "HREF" | "GET" | "POST";

/** Callback that validates and merges OAuth2 parameters into the configuration */
type setParametersType = (parameters: IOAuth2CustomParameters) => IOAuth2Parameters;

/** Callback that validates and merges discovery metadata into the configuration */
type setMetadataType = (metadata: Record<string, unknown>) => IOAuth2Metadata;

/**
 * Builds the headers for an OAuth2 request.
 * @param configOptions Normalized configuration options
 * @param parameters OAuth2 parameters, including the optional bearer token
 * @param useBearerHeader Whether the token travels in the Authorization header
 * @returns Request headers
 */
const buildHeaders = (
    configOptions: IOAuth2Options,
    parameters: IOAuth2CustomParameters,
    useBearerHeader: boolean,
): HttpHeaders => {
    const headersInit: Record<string, string> = {
        Accept: "application/json",
        "Content-Type": configOptions.content_type ?? "application/x-www-form-urlencoded",
    };

    if (useBearerHeader) headersInit["Authorization"] = `Bearer ${parameters["token"]}`;

    return new HttpHeaders(headersInit)
}

/**
 * Returns the parameters to send in the request without mutating the source.
 * @param parameters Source parameters
 * @param useBearerHeader Whether the token travels in the Authorization header
 * @returns Parameters for the request
 */
const withoutToken = (
    parameters: IOAuth2CustomParameters,
    useBearerHeader: boolean,
): IOAuth2CustomParameters => {
    if (!useBearerHeader) return parameters

    const requestParameters = { ...parameters }
    delete requestParameters["token"]

    return requestParameters
}

/**
 * Stringifies the OAuth2 parameters into Angular query parameters.
 * @param parameters Parameters for the request
 * @param functionName Caller name used in the error cause
 * @returns Query parameters for the request
 */
const buildParams = (
    parameters: IOAuth2CustomParameters,
    functionName: string,
): HttpParams => new HttpParams({
    fromObject: stringifyParameters(parameters, functionName),
})

/** Default navigation callback: assigns the URL to location.href */
const navigateTo = (url: string): void => {
    location.href = url;
}

/**
 * Builds the target URL and navigates to the endpoint.
 * @param url Endpoint URL
 * @param params Query parameters for the request
 * @param navigate Navigation callback
 * @returns Nothing
 */
const redirect = (
    url: string,
    params: HttpParams,
    navigate: (url: string) => void,
): void => {
    // TODO: Implement save status
    // _save_state(config, {})

    const req = new HttpRequest<string>("GET", url, null, { params });
    navigate(req.urlWithParams);
}

/**
 * Parses an HTTP response into validated parameters or metadata.
 * @param response Raw HTTP response
 * @param areParameters Whether the response contains parameters instead of metadata
 * @param setParameters Merges validated parameters into the configuration
 * @param setMetadata Merges validated metadata into the configuration
 * @param functionName Caller name used in the error cause
 * @returns Validated parameters or metadata
 */
const parseResponse = (
    response: payloadType,
    areParameters: boolean,
    setParameters: setParametersType,
    setMetadata: setMetadataType,
    functionName: string,
): IOAuth2Parameters | IOAuth2Metadata => {
    const source = response as stringsObjectType;

    return areParameters
        ? setParameters(parseParameters(source, functionName))
        : setMetadata(parseMetadata(source, functionName))
}

/**
 * Request to an OAuth2 endpoint. Redirects to the endpoint or makes a HttpClient
 * get or post request.
 *
 * @param httpClient HttpClient object
 * @param configOptions Normalized configuration options
 * @param setParameters Merges validated parameters into the current configuration
 * @param setMetadata Merges validated metadata into the current configuration
 * @param method Request method ("HREF" for redirection)
 * @param url Endpoint URL
 * @param parameters OAuth2 parameters (standard and custom) for the request
 * @param endpoint Endpoint name (for error messages and to determine the type of response)
 * @param navigate Navigation callback used by the HREF method
 * @returns Promise with the validated parameters or metadata
 * @throws If the endpoint URL is missing or the response cannot be parsed
 */
export const request = async (
    httpClient: HttpClient,
    configOptions: IOAuth2Options,
    setParameters: setParametersType,
    setMetadata: setMetadataType,
    method: requestMethodType,
    url: string,
    parameters: IOAuth2CustomParameters = {},
    endpoint: keyof IOAuth2Methods,
    navigate: (url: string) => void = navigateTo,
): Promise<IOAuth2Parameters | IOAuth2Metadata> => {
    const functionName = `request ${endpoint}`;
    const cause = `oauth2 ${functionName}`;

    if (!url) throw new Error("missing endpoint.", { cause });

    const useBearerHeader =
        endpoint === "revocation" && configOptions.revocation_bearer_header === true;
    const headers = buildHeaders(configOptions, parameters, useBearerHeader);
    const params = buildParams(withoutToken(parameters, useBearerHeader), functionName);

    if (method === "HREF") {
        redirect(url, params, navigate);
        return {}
    }

    const req: Observable<payloadType> = method === "POST"
        ? httpClient.post<payloadType>(url, "null", {
              headers,
              params,
              observe: "body",
          })
        : httpClient.get<payloadType>(url, {
              headers,
              params,
              observe: "body",
          });

    return lastValueFrom(
        req.pipe(
            map(res =>
                parseResponse(
                    res,
                    endpoint !== "discovery",
                    setParameters,
                    setMetadata,
                    functionName,
                )
            )
        )
    )
}
