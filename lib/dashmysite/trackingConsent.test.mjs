import test from "node:test";
import assert from "node:assert/strict";

import {
    TRACKING_CONSENT_KEY,
    TRACKING_CONSENT_MAX_AGE,
    getTrackingConsent,
    setTrackingConsent
} from "./trackingConsent.mjs";


const NOW = Date.UTC(2026, 11, 29);

function createStorage() {
    const values = new Map();

    return {
        getItem(key) {
            return values.get(key) ?? null;
        },
        setItem(key, value) {
            values.set(key, value);
        }
    };
}


test("Ohne gespeicherte Entscheidung ist Tracking nicht erlaubt", () => {
    const storage = createStorage();

    assert.equal(getTrackingConsent(storage, NOW), null);
});


test("Speichert eine Zustimmung", () => {
    const storage = createStorage();

    assert.equal(setTrackingConsent(true, storage, NOW), true);
    assert.equal(getTrackingConsent(storage, NOW), true);
});


test("Speichert eine Ablehnung", () => {
    const storage = createStorage();

    assert.equal(setTrackingConsent(false, storage, NOW), true);
    assert.equal(getTrackingConsent(storage, NOW), false);
});


test("Eine Zustimmung kann widerrufen werden", () => {
    const storage = createStorage();

    setTrackingConsent(true, storage, NOW);
    setTrackingConsent(false, storage, NOW + 1000);

    assert.equal(
        getTrackingConsent(storage, NOW + 1000),
        false
    );
});


test("Entscheidungen verlieren nach 180 Tagen ihre Gültigkeit", () => {
    for (const decision of [true, false]) {
        const storage = createStorage();

        setTrackingConsent(decision, storage, NOW);

        assert.equal(
            getTrackingConsent(
                storage,
                NOW + TRACKING_CONSENT_MAX_AGE - 1
            ),
            decision
        );

        assert.equal(
            getTrackingConsent(
                storage,
                NOW + TRACKING_CONSENT_MAX_AGE
            ),
            null
        );
    }
});


test("Ungültige gespeicherte Entscheidungen erlauben kein Tracking", () => {
    const storage = createStorage();

    for (const value of [
        "ungueltiges JSON",
        "{}",
        "null",
        JSON.stringify({
            statistics: "true",
            decidedAt: NOW
        }),
        JSON.stringify({
            statistics: true,
            decidedAt: NOW + 1000
        })
    ]) {
        storage.setItem(TRACKING_CONSENT_KEY, value);

        assert.equal(
            getTrackingConsent(storage, NOW),
            null
        );
    }
});


test("Der bisherige Cookie-Hinweis gilt nicht als Einwilligung", () => {
    const storage = createStorage();

    storage.setItem(
        "cookie-notice-date",
        new Date(NOW).toISOString()
    );

    assert.equal(getTrackingConsent(storage, NOW), null);
});


test("Fehlender Zugriff auf Local Storage erlaubt kein Tracking", () => {
    const storage = {
        getItem() {
            throw new Error("Storage unavailable");
        },
        setItem() {
            throw new Error("Storage unavailable");
        }
    };

    assert.equal(getTrackingConsent(storage, NOW), null);
    assert.equal(setTrackingConsent(true, storage, NOW), false);
});