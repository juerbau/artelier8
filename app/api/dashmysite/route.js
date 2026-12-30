import { NextResponse } from "next/server";
import getReferrerOrigin from "@/lib/dashmysite/getReferrerOrigin.mjs";
import isTrackablePath from "@/lib/dashmysite/isTrackablePath.mjs";
import { trackingConfig } from "@/lib/dashmysite/trackingConfig";

export const runtime = "nodejs";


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

        if (!isTrackablePath(pathname, trackingConfig)) {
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

        if (response.status === 204) {
            return new NextResponse(null, {
                status: 204
            });
        }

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
        console.error("DashMySite proxy error:", error);

        return NextResponse.json(
            { success: false },
            { status: 500 }
        );
    }
}
