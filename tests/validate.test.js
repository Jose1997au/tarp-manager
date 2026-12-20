import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanTarpId, cleanTarpFields, cleanNoteBody } from "../server/lib/validate.js";
import { idPrefixForSize } from "../server/db/tarps.js";

test("tarp IDs are uppercased and checked", () => {
    assert.equal(cleanTarpId(" 1020-a1 "), "1020-A1");
    assert.throws(() => cleanTarpId("bad id!"), { status: 400 });
    assert.throws(() => cleanTarpId(""), { status: 400 });
});

test("PATCH only returns fields that were sent, and never the id", () => {
    assert.deepEqual(cleanTarpFields({ color: " Blue ", id: "HACK" }, { partial: true }), { color: "Blue" });
});

test("sizes must be positive numbers", () => {
    assert.throws(() => cleanTarpFields({ width_ft: -5 }), { status: 400 });
    assert.equal(cleanTarpFields({ width_ft: "" }).width_ft, null);
});

test("notes can't be empty", () => {
    assert.throws(() => cleanNoteBody("   "), { status: 400 });
});

test("ID prefix follows the original naming (10 x 20 -> 1020-A)", () => {
    assert.equal(idPrefixForSize(10, 20), "1020-A");
    assert.equal(idPrefixForSize(null, null), "T-");
});

import { cleanDisplayName } from "../server/lib/validate.js";

test("display names: trimmed, empty means none, max 60", () => {
    assert.equal(cleanDisplayName("  Jose   Aquino "), "Jose Aquino");
    assert.equal(cleanDisplayName("   "), null);
    assert.throws(() => cleanDisplayName("x".repeat(61)), { status: 400 });
});
