import test from "node:test";
import assert from "node:assert/strict";

import isTrackablePath from "./isTrackablePath.mjs";
import getReferrerOrigin from "./getReferrerOrigin.mjs";


const artelierConfig = {
    locales: ["de", "en"],
    excludedPages: ["message", "order"]
};

const feegefluesterConfig = {
    locales: [],
    excludedPages: ["kontakt"]
};


test("Akzeptiert unterstützte Sprachpfade", () => {
    assert.equal(isTrackablePath("/de", artelierConfig), true);
    assert.equal(isTrackablePath("/en/gallery", artelierConfig), true);
});


test("Lehnt nicht unterstützte Sprachpfade ab", () => {
    assert.equal(isTrackablePath("/", artelierConfig), false);
    assert.equal(isTrackablePath("/fr/gallery", artelierConfig), false);
});


test("Schließt konfigurierte Seiten und ihre Unterseiten aus", () => {
    for (const pathname of [
        "/de/message",
        "/en/message",
        "/de/order",
        "/en/order/details"
    ]) {
        assert.equal(isTrackablePath(pathname, artelierConfig), false);
    }
});


test("Unterstützt Websites ohne Sprachpräfix", () => {
    assert.equal(isTrackablePath("/", feegefluesterConfig), true);
    assert.equal(isTrackablePath("/verstehen", feegefluesterConfig), true);
    assert.equal(isTrackablePath("/kontakt", feegefluesterConfig), false);
    assert.equal(isTrackablePath("/kontakt/danke", feegefluesterConfig), false);
});


test("Lehnt ungültige Pfade ab", () => {
    for (const pathname of [null, undefined, "", 123, "de/gallery"]) {
        assert.equal(isTrackablePath(pathname, artelierConfig), false);
    }
});


test("Reduziert Referrer auf ihren Origin", () => {
    assert.equal(
        getReferrerOrigin("https://google.de/search?q=kunst#bilder"),
        "https://google.de"
    );

    assert.equal(
        getReferrerOrigin("https://instagram.com/artelier8"),
        "https://instagram.com"
    );
});


test("Lehnt ungültige Referrer ab", () => {
    for (const referrer of [
        null, undefined, "", "ungueltig", "file:///test"
    ]) {
        assert.equal(getReferrerOrigin(referrer), null);
    }
});