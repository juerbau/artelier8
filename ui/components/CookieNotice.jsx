"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cookieContent } from "@/lib/i18n/cookieContent";
import useTrackingConsent from "@/lib/dashmysite/useTrackingConsent";
import {setTrackingConsent} from "@/lib/dashmysite/trackingConsent.mjs";
import {cn} from "@/lib/utils/cn";


const buttonClassName =
    "border border-white/30 rounded-full px-4 py-2 " +
    "hover:bg-white/10 hover:cursor-pointer transition-colors";


export default function CookieNotice() {
    const [ready, setReady] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [storageError, setStorageError] = useState(false);

    const pathname = usePathname();
    const consent = useTrackingConsent();

    const pathLocale = pathname?.split("/")[1];
    const locale = cookieContent[pathLocale] ? pathLocale : "de";
    const content = cookieContent[locale];

    const visible = ready && !dismissed && consent === null;

    useEffect(() => {
        const timer = setTimeout(() => {
            setReady(true);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    function handleChoice(statistics) {
        const saved = setTrackingConsent(statistics);

        if (!saved) {
            setStorageError(true);
            return;
        }

        try {
            localStorage.removeItem("cookie-notice-date");
        } catch {
            // Der alte Hinweis gilt nicht als Einwilligung.
        }

        setStorageError(false);
        setDismissed(false);
    }

    function handleClose() {
        setStorageError(false);
        setDismissed(true);
    }

    if (
        pathname === `/${locale}/privacy` ||
        pathname === `/${locale}/privacy/` ||
        !visible
    ) {
        return null;
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: 1.2,
                ease: [0.22, 1, 0.36, 1]
            }}
            className="fixed bottom-6 left-0 w-full flex justify-center pointer-events-none z-40"
        >
            <div className="w-full max-w-3xl px-4 flex justify-center">
                <div
                    role="region"
                    aria-label={content.label}
                    className={cn("pointer-events-auto text-small font-roboto",
                        "text-white bg-[#505c6c]/90 backdrop-blur-xl border border-white/15 shadow-lg",
                        "px-5 py-3 rounded-2xl"
                    )}
                >
                    <p className="text-center leading-relaxed">
                        {content.text}{" "}
                        {content.withdrawal}{" "}
                        <Link
                            href={`/${locale}/privacy`}
                            className="underline underline-offset-4 hover:font-bold transition-colors"
                        >
                            {content.link}
                        </Link>.
                    </p>

                    <div className="flex flex-wrap justify-center gap-3 mt-3">
                        <button
                            type="button"
                            onClick={() => handleChoice(false)}
                            className={buttonClassName}
                        >
                            {content.decline}
                        </button>

                        <button
                            type="button"
                            onClick={() => handleChoice(true)}
                            className={buttonClassName}
                        >
                            {content.accept}
                        </button>
                    </div>

                    {storageError && (
                        <div
                            role="status"
                            className="mt-3 text-center"
                        >
                            <p>{content.storageError}</p>

                            <button
                                type="button"
                                onClick={handleClose}
                                className={`${buttonClassName} mt-2`}
                            >
                                {content.close}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}