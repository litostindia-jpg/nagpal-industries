import ContactUs from "../../components/ContactUs";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FaqSection from "../../components/FaqSection";
import { cleanSchemaMarkup } from "../../lib/categorySeo";
import { getStaticPageSeoBundle } from "../../lib/seoMetadata";

const CONTACT_DEFAULTS = {
  title: "Contact Us - Nagpal Natraj Industries",
  description:
    "Get in touch with Nagpal Natraj Industries for premium corrugated board machinery.",
  path: "/contact",
};

export async function generateMetadata() {
  const { metadata } = await getStaticPageSeoBundle("contact", CONTACT_DEFAULTS);
  return metadata;
}

export default async function ContactPage() {
  const { pageSeo, settings } = await getStaticPageSeoBundle("contact", CONTACT_DEFAULTS);
  const schemaJson = cleanSchemaMarkup(pageSeo?.schema_markup);
  const contactPageFaqs = settings?.section_faqs?.contact_page || [];

  return (
    <main className="min-h-screen bg-white flex flex-col font-sans selection:bg-[#b8965a] selection:text-white">
      {schemaJson && (
        <script
          id="contact-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      <Header />
      <div className="pt-24 md:pt-32 pb-16 bg-[#faf8f5]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-black uppercase text-[#1c1917] tracking-wider mb-4">Contact Us</h1>
          <p className="text-zinc-500 max-w-2xl mx-auto font-medium">We&apos;re here to help and answer any question you might have. We look forward to hearing from you.</p>
        </div>
      </div>
      <FaqSection faqs={contactPageFaqs} heading="Contact Page FAQs" />
      <ContactUs />
      <Footer />
    </main>
  );
}
