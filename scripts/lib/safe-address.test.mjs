// isSafeAddress: the link rule the Docusaurus site components share.
import test from "node:test";
import assert from "node:assert/strict";
import { isRealAddress, isSafeAddress } from "./safe-address.mjs";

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

test("isRealAddress: web, mail, site-absolute and fragment addresses only", () => {
  for (const a of ["https://example.org", "HTTP://example.org", "mailto:a@example.org", "/radio-field", "#anatomy", " https://example.org "]) {
    assert.equal(isRealAddress(a), true, a);
  }
  for (const a of ["n/a", "placeholder link", "x/y", "./x", "../x", "x?a=b:c"]) {
    assert.equal(isRealAddress(a), false, a);
  }
});

test("isRealAddress rejects everything isSafeAddress rejects", () => {
  for (const a of ["javascript:alert(1)", " javascript:alert(1)", "\tjava\nscript:alert(1)", "data:text/html,x", "//evil.example", "/\\evil.example", "/\\/evil", ""]) {
    assert.equal(isSafeAddress(a), false, a);
    assert.equal(isRealAddress(a), false, a);
  }
});
