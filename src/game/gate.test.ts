import { describe, expect, it } from "vitest";
import { checkPassword, normalizeAnswer, sha256Hex } from "./gate";
import { PASSWORD_HASH } from "@/content/gate";

describe("sha256Hex", () => {
  it("geeft de bekende testvectoren", () => {
    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")).toBe(
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
    );
  });

  it("werkt over meerdere blokken en met niet-ASCII-tekens", () => {
    expect(sha256Hex("a".repeat(1000))).toBe("41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3");
    expect(sha256Hex("é")).toHaveLength(64);
  });
});

describe("toegangspoort", () => {
  it("trekt invoer gelijk", () => {
    expect(normalizeAnswer("  AbC ")).toBe("abc");
  });

  it("weigert lege of verkeerde invoer", () => {
    expect(checkPassword("", PASSWORD_HASH)).toBe(false);
    expect(checkPassword("   ", PASSWORD_HASH)).toBe(false);
    expect(checkPassword("pepernoot", PASSWORD_HASH)).toBe(false);
  });

  it("de hash in de content is een geldige SHA-256", () => {
    expect(PASSWORD_HASH).toMatch(/^[0-9a-f]{64}$/);
  });
});
