"use client";

import { useSyncExternalStore } from "react";
import {
    getTrackingConsent,
    subscribeTrackingConsent
} from "./trackingConsent.mjs";

const getServerSnapshot = () => null;


export default function useTrackingConsent() {
    return useSyncExternalStore(
        subscribeTrackingConsent,
        getTrackingConsent,
        getServerSnapshot
    );
}