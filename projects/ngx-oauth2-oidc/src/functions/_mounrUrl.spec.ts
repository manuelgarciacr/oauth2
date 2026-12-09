/**
 * Copyright (c) 2026 Manuel García Criado
 * SPDX-License-Identifier: MIT
 *
 * Tests for mountUrl
 */

import { mountUrl } from "./_mounrUrl"

describe("mountUrl", () => {
    it("should return the base url when no options are provided", () => {
        expect(mountUrl("https://example.com/path")).toBe("https://example.com/path")
    })

    it("should prepend protocol when missing", () => {
        expect(mountUrl("example.com", "https")).toBe("https://example.com")
    })

    it("should replace an existing protocol", () => {
        expect(mountUrl("http://example.com", "https")).toBe("https://example.com")
    })

    it("should keep the url when the protocol already matches case-insensitively", () => {
        expect(mountUrl("HTTPS://example.com/path", "https")).toBe("HTTPS://example.com/path")
    })

    it("should normalize the protocol to lowercase", () => {
        expect(mountUrl("example.com", "HTTP")).toBe("http://example.com")
    })

    it("should strip leading separators when prepending a protocol", () => {
        expect(mountUrl("://example.com", "https")).toBe("https://example.com");
        expect(mountUrl("///example.com", "https")).toBe("https://example.com")
    })

    it("should append the suffix as a path segment", () => {
        expect(mountUrl("https://example.com", undefined, "callback")).toBe(
            "https://example.com/callback"
        )
    })

    it("should trim trailing separators before appending the suffix", () => {
        expect(mountUrl("https://example.com/", undefined, "callback")).toBe(
            "https://example.com/callback"
        );
        expect(mountUrl("https://example.com:", undefined, "callback")).toBe(
            "https://example.com/callback"
        )
    })

    it("should remove trailing slashes when requested", () => {
        expect(mountUrl("https://example.com/path///", undefined, undefined, true)).toBe(
            "https://example.com/path"
        )
    })

    it("should not remove trailing slashes when not requested", () => {
        expect(mountUrl("https://example.com/path///")).toBe("https://example.com/path///")
    })

    it("should compose protocol, suffix and trailing slash removal", () => {
        expect(mountUrl("http://example.com/", "https", "authorize/", true)).toBe(
            "https://example.com/authorize"
        )
    })

    it("should not append an empty suffix", () => {
        expect(mountUrl("https://example.com", undefined, "")).toBe("https://example.com")
    })
})
