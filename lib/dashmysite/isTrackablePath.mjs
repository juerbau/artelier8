export default function isTrackablePath(
    pathname,
    { locales = [], excludedPages = [] } = {}
) {
    if (typeof pathname !== "string" || !pathname.startsWith("/")) {
        return false;
    }

    const segments = pathname.split("/").filter(Boolean);
    const hasLocales = locales.length > 0;

    if (hasLocales && !locales.includes(segments[0])) {
        return false;
    }

    const page = segments[hasLocales ? 1 : 0];

    return !excludedPages.includes(page);
}