"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import getReferrerOrigin from "@/lib/dashmysite/getReferrerOrigin.mjs";
import isTrackablePath from "@/lib/dashmysite/isTrackablePath.mjs";
import { trackingConfig } from "@/lib/dashmysite/trackingConfig";
import useTrackingConsent from "@/lib/dashmysite/useTrackingConsent";
import { getTrackingConsent } from "@/lib/dashmysite/trackingConsent.mjs";

const SESSION_TIMEOUT = 30 * 60 * 1000;


export default function DashMySiteTracker() {
    const pathname = usePathname();
    const sessionRef = useRef(null);
    const consent = useTrackingConsent();

    useEffect(() => {

        if (consent !== true || getTrackingConsent() !== true) {
            sessionRef.current = null;
            return;
        }

        if (!isTrackablePath(pathname, trackingConfig)) {
            return;
        }

        const now = Date.now();
        const session = sessionRef.current;

        if (
            !session ||
            now - session.lastSeen >= SESSION_TIMEOUT
        ) {
            sessionRef.current = {
                matchKey: crypto.randomUUID(),
                lastSeen: now,
            };

        } else {
            session.lastSeen = now;
        }

        fetch("/api/dashmysite", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                pathname,
                matchKey: sessionRef.current.matchKey,
                referrer: getReferrerOrigin(document.referrer),
            }),
        })
            .then((response) => {
                if (!response.ok) {
                    console.error(
                        "[DashMySite] Tracking failed:",
                        response.status
                    );
                }
            })
            .catch((error) => {
                console.error("[DashMySite] Network error:", error);
            });

    }, [pathname, consent]);

    return null;
}
