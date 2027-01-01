import { createClient } from "@sanity/client";
import { sanityConfig } from "@/sanity/sanityConfig";

export const client = createClient({
    ...sanityConfig,
    useCdn: false,
});