import {legalContent} from "@/lib/i18n/legalContent";
import {getSafeLocale} from "@/lib/i18n/getSafeLocale";
import { cookieContent } from "@/lib/i18n/cookieContent";
import PrivacySettings from "@/ui/components/legal/PrivacySettings";
import LegalContent from "@/ui/components/legal/LegalContent";
import LegalHeading from "@/ui/components/legal/LegalHeading";
import FadeInSection from "@/ui/components/FadeInSection";
import PageContent from "@/ui/components/util/PageContent";


export async function generateMetadata({params}) {

    const locale = await getSafeLocale(params);
    const data = legalContent.privacy[locale] ?? legalContent.privacy.de;

    return {
        title: `${data.title} – ARTelier8`,
        description: data.description,
        robots: {
            index: false,
            follow: true,
        },
    };
}


export default async function PrivacyPage({params}) {

    const locale = await getSafeLocale(params);
    const data = legalContent.privacy[locale] ?? legalContent.privacy.de;

    return (
        <PageContent
            width="md"
            className="font-roboto"
        >
            <FadeInSection as="section">
                <LegalHeading title={data.title} note={data.note}/>
            </FadeInSection>

            <PrivacySettings
                content={cookieContent[locale]}
                className="space-y-4 border border-white/20 rounded-xl p-5 scroll-mt-24 my-10"
                buttonClassName="border border-white/30 rounded-full px-4 py-2 hover:bg-white/10 cursor-pointer transition-colors"
            />

            <FadeInSection as="section" delay={0.3}>
                <LegalContent sections={data.sections}/>
            </FadeInSection>
        </PageContent>
    );
}