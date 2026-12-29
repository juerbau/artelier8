import { SUPPORTED_LOCALES } from "@/lib/i18n/locales";

export const trackingConfig = {
    locales: SUPPORTED_LOCALES,
    excludedPages: [
        "message",
        "order",
        "imprint",
        "privacy"
    ]
};