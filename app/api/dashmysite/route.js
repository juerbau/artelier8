import { NextResponse } from "next/server";
import {SUPPORTED_LOCALES} from "@/lib/i18n/locales";
import getReferrerOrigin from "@/lib/dashmysite/getReferrerOrigin.mjs";


export const runtime = "nodejs";


function isTrackablePath(pathname) {
    const segments = pathname.split("/").filter(Boolean);

    const locale = segments[0];
    const page = segments[1];

    if (!SUPPORTED_LOCALES.includes(locale)) {
        return false;
    }

    if (page === "message" || page === "order") {
        return false;
    }

    return true;
}


export async function POST(request) {

    if (
        !process.env.DASHMYSITE_API_URL ||
        !process.env.DASHMYSITE_API_SECRET ||
        !process.env.DASHMYSITE_SITE_KEY
    ) {
        return NextResponse.json(
            { success: false },
            { status: 503 }
        );
    }

    try {
        const { pathname, matchKey, referrer } = await request.json();


        // Eingaben aus dem Browser prüfen
        if (
            typeof pathname !== "string" ||
            !pathname.startsWith("/") ||
            pathname.length > 2048 ||
            typeof matchKey !== "string" ||
            pathname.includes("?") ||
            pathname.includes("#") ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(matchKey)
        ) {
            return NextResponse.json(
                { success: false },
                { status: 400 }
            );
        }

        if (!isTrackablePath(pathname)) {
            return NextResponse.json(
                { success: false },
                { status: 400 }
            );
        }

        const userAgent = request.headers.get("user-agent");
        const platform = request.headers.get("sec-ch-ua-platform");
        const browser = request.headers.get("sec-ch-ua");
        const device = request.headers.get("sec-ch-ua-mobile");
        const language = request.headers.get("Accept-Language");
        const country = request.headers.get("x-vercel-ip-country");

        const response = await fetch(process.env.DASHMYSITE_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.DASHMYSITE_API_SECRET}`,
                ...(userAgent && { "User-Agent": userAgent }),
                ...(platform && { "Sec-CH-UA-Platform": platform }),
                ...(browser && { "Sec-CH-UA": browser }),
                ...(device && { "Sec-CH-UA-Mobile": device }),
                ...(language && { "Accept-Language": language }),
                ...(country && { "X-DashMySite-Country": country }),
            },
            body: JSON.stringify({
                siteKey: process.env.DASHMYSITE_SITE_KEY,
                pathname,
                matchKey,
                referrer: getReferrerOrigin(referrer),
            }),
            cache: "no-store",
        });

        if (!response.ok) {
            console.error(
                "DashMySite tracking failed:",
                response.status
            );

            return NextResponse.json(
                { success: false },
                { status: 502 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("ARTelier8 DashMySite proxy error:", error);

        return NextResponse.json(
            { success: false },
            { status: 500 }
        );
    }
}
