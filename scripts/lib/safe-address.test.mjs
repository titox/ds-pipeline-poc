// isSafeAddress: the link rule the Docusaurus site components share.
import test from "node:test";
import assert from "node:assert/strict";
import { isSafeAddress } from "./safe-address.mjs";

test("rejects scripting schemes and protocol-relative addresses", () => {
  for (const a of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "\tjava\nscript:alert(1)", "data:text/html,x", "vbscript:x", "//evil.example", "\\\\evil.example", "/\\evil.example", "/\\/evil", "\\/evil.example", "placeholder link:x", ""]) {
    assert.equal(isSafeAddress(a), false, a);
  }
});

test("accepts web, mail, site-absolute, fragment and relative addresses", () => {
  for (const a of ["https://example.org", "HTTP://example.org", "mailto:a@example.org", "/radio-field", "#anatomy", "./x", "../x", "x/y", "x?a=b:c", "/ok", "/a\\b"]) {
    assert.equal(isSafeAddress(a), true, a);
  }
});
