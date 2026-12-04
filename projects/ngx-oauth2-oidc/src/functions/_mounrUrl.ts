/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Public API Surface of ngx-oauth2-oidc
 *
 * Normalizes the URL to use the given protocol.
 * Replaces an existing scheme or prepends one if missing.
 * Appends the given suffix as a path segment, stripping trailing
 * ":" or "/" before joining.
 * Optionally removes all trailing slashes.
 */

/**
 * @param base Initial URL
 * @param protocol New protocol
 * @param sufix URL sufix
 * @param removeTrailingSlash If true, removes trailing slashes
 * @returns New URL
 */
export const mountUrl = (
    base: string,
    protocol?: string,
    sufix?: string,
    removeTrailingSlash?: boolean,
) => {
    let url = base;

    if (protocol) {
        const newProtocol = `${protocol.toLowerCase()}://`;
        const baseProtocol = url.match(/^[a-zA-Z][a-zA-Z0-9+\-.]*:\/\//);

        if (baseProtocol) {
            url =
                baseProtocol[0].toLowerCase() === newProtocol
                    ? url
                    : newProtocol + url.slice(baseProtocol[0].length)
        } else {
            url = newProtocol + url.replace(/^[:/]+/, "")
        }
    }

    if (sufix) {
        url = url.replace(/[:/]+$/, "") + `/${sufix}`
    }

    if (removeTrailingSlash) {
        url = url.replace(/\/+$/, "")
    }

    return url
}
