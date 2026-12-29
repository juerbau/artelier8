export default function getReferrerOrigin(referrer) {
    if (typeof referrer !== "string" || !referrer.trim()) {
        return null;
    }

    try {
        const url = new URL(referrer);

        if (!["http:", "https:"].includes(url.protocol)) {
            return null;
        }

        return url.origin;
    } catch {
        return null;
    }
}