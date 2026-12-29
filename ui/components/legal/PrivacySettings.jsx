"use client";

import { useState } from "react";
import useTrackingConsent from "@/lib/dashmysite/useTrackingConsent";
import { setTrackingConsent } from "@/lib/dashmysite/trackingConsent.mjs";


export default function PrivacySettings({
                                            content,
                                            className,
                                            buttonClassName
                                        }) {
    const consent = useTrackingConsent();
    const [storageError, setStorageError] = useState(false);

    function handleChoice(statistics) {
        setStorageError(!setTrackingConsent(statistics));
    }

    return (
        <section
            id="privacy-settings"
            className={className}
        >
            <h2 className="text-body">
                {content.label}
            </h2>

            <p className="text-meta leading-relaxed">
                {content.text}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p aria-live="polite">
                    {content.status}:{" "}
                    <span className="font-medium">
                        {consent === true
                            ? content.allowed
                            : consent === false
                                ? content.denied
                                : content.undecided}
                    </span>
                </p>

                <div className="flex flex-wrap gap-2">
                    {consent !== true && (
                        <button
                            type="button"
                            onClick={() => handleChoice(true)}
                            className={buttonClassName}
                        >
                            {content.accept}
                        </button>
                    )}

                    {consent !== false && (
                        <button
                            type="button"
                            onClick={() => handleChoice(false)}
                            className={buttonClassName}
                        >
                            {consent === true
                                ? content.revoke
                                : content.decline}
                        </button>
                    )}
                </div>
            </div>

            {storageError && (
                <p role="status" className="text-small">
                    {content.storageError}
                </p>
            )}
        </section>
    );
}