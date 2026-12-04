/**
 * Shared layout for legal pages (Privacy Policy, Terms of Service).
 * Long-form text is styled with the Tailwind typography plugin.
 */

import { useEffect, type ReactNode } from "react";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { GradientBackground } from "@/components/common/gradient-background";

export const LEGAL_CONTACT = {
  businessName: "SlyFox Studios",
  location: "La Lucia, Umhlanga, Durban, South Africa",
  email: "info@slyfox.co.za",
  phone: "+27 76 916 3113",
  phoneHref: "tel:+27769163113",
};

interface LegalPageProps {
  title: string;
  documentTitle: string;
  intro: string;
  lastUpdated: string;
  children: ReactNode;
}

export function LegalPage({ title, documentTitle, intro, lastUpdated, children }: LegalPageProps) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = documentTitle;
    return () => {
      document.title = previousTitle;
    };
  }, [documentTitle]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />

      <GradientBackground section="legal" className="pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-12 pb-8 border-b border-white/10">
            <h1 className="text-4xl lg:text-5xl mb-4 text-salmon">{title}</h1>
            <p className="text-lg text-muted-foreground">{intro}</p>
            <p className="mt-4 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          </header>

          <article className="legal-content prose prose-invert max-w-none prose-headings:text-salmon prose-h2:text-2xl prose-h2:mt-12 prose-h3:text-white prose-h3:text-lg prose-a:text-cyan prose-a:no-underline hover:prose-a:underline prose-strong:text-white">
            {children}
          </article>
        </div>
      </GradientBackground>

      <Footer />
    </div>
  );
}

export function LegalContactDetails() {
  return (
    <p>
      {LEGAL_CONTACT.businessName}
      <br />
      {LEGAL_CONTACT.location}
      <br />
      Email: <a href={`mailto:${LEGAL_CONTACT.email}`}>{LEGAL_CONTACT.email}</a>
      <br />
      Phone: <a href={LEGAL_CONTACT.phoneHref}>{LEGAL_CONTACT.phone}</a>
    </p>
  );
}
