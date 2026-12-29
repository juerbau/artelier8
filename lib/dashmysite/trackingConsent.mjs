export const TRACKING_CONSENT_KEY = "dashmysite-consent-v1";

export const TRACKING_CONSENT_MAX_AGE =
    180 * 24 * 60 * 60 * 1000;

const CONSENT_CHANGE_EVENT = "dashmysite-consent-changed";

let storageWriteFailed = false;


function getStorage(storage) {
    if (storage !== undefined) {
        return storage;
    }

    return typeof window !== "undefined"
        ? window.localStorage
        : null;
}


export function getTrackingConsent(
    storage,
    now = Date.now()
) {

    if (storage === undefined && storageWriteFailed) {
        return null;
    }

    try {
        const stored = getStorage(storage)
            ?.getItem(TRACKING_CONSENT_KEY);

        if (!stored) {
            return null;
        }

        const consent = JSON.parse(stored);

        if (
            typeof consent?.statistics !== "boolean" ||
            !Number.isSafeInteger(consent.decidedAt) ||
            consent.decidedAt < 0 ||
            consent.decidedAt > now ||
            now - consent.decidedAt >= TRACKING_CONSENT_MAX_AGE
        ) {
            return null;
        }

        return consent.statistics;
    } catch {
        return null;
    }
}


export function setTrackingConsent(
    statistics,
    storage,
    now = Date.now()
) {
    if (typeof statistics !== "boolean") {
        throw new TypeError("Ungültige Einwilligungsentscheidung.");
    }

    const isBrowser =
        storage === undefined && typeof window !== "undefined";

    let target;
    let saved = false;

    try {
        target = getStorage(storage);

        if (target) {
            target.setItem(
                TRACKING_CONSENT_KEY,
                JSON.stringify({
                    statistics,
                    decidedAt: now
                })
            );

            saved = true;
        }
    } catch {
        if (!statistics) {
            try {
                target?.removeItem(TRACKING_CONSENT_KEY);
            } catch {
                // Keine dauerhafte Speicherung möglich.
            }
        }
    }

    if (isBrowser) {
        storageWriteFailed = !saved;

        window.dispatchEvent(
            new Event(CONSENT_CHANGE_EVENT)
        );
    }

    return saved;
}


export function subscribeTrackingConsent(listener) {
    if (typeof window === "undefined") {
        return () => {};
    }

    function handleStorage(event) {
        if (
            event.key === TRACKING_CONSENT_KEY ||
            event.key === null
        ) {
            listener();
        }
    }

    window.addEventListener(CONSENT_CHANGE_EVENT, listener);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", listener);

    return () => {
        window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("focus", listener);
    };
}
