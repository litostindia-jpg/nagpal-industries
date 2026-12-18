"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Products from "./Products";
import ContactUs from "./ContactUs";
import FaqSection from "./FaqSection";
import { submitInquiryEmail } from "../lib/sendInquiry";

export default function ProductDetailClient({ initialProductSlug = null }) {
  const params = useParams();
  const slug = initialProductSlug || params?.productSlug || params?.slug;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedTab, setSelectedTab] = useState(null);

  // Inquiry form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/products?slug=${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
          setMessage(`Hi, I am interested in your "${data.title}". Please send me the price quote, technical specifications, and delivery terms.`);
        }
      } catch (err) {
        console.error("Failed to load product details.", err);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProduct();
    }
  }, [slug, apiBaseUrl]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      await submitInquiryEmail({
        name,
        email,
        phone,
        machine: product?.title || "Product Detail Inquiry",
        message,
        source: "product_detail_page",
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
    } catch (err) {
      setSubmitError(err.message || "Could not send inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-[#b8965a]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col justify-between">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-32 text-center space-y-4">
          <h2 className="text-2xl font-black text-[#1c1917]">Product Not Found</h2>
          <p className="text-sm text-[#57534e]">The machine you are looking for might have been removed or renamed.</p>
          <Link href="/products" className="inline-block px-6 py-3 bg-[#b8965a] text-white text-xs font-bold rounded-xl uppercase tracking-wider">
            Back to Machinery catalog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c1917] flex flex-col font-sans selection:bg-[#b8965a] selection:text-white">
      <Header />

      <main className="flex-1 pt-28 md:pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

          {/* Left Column: Images Gallery & Title */}
          <div className="lg:col-span-7 space-y-6">
            {/* Main Image View */}
            <div className="rounded-3xl overflow-hidden border border-[#eaddc7]/50 bg-white p-2 shadow-sm">
              <div className="h-[300px] md:h-[440px] rounded-2xl overflow-hidden bg-white relative p-2">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[activeImageIdx]}
                    alt={product.title}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-zinc-400">No Image Uploaded</div>
                )}
              </div>
            </div>

            {/* Thumbnail Navigation */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-20 w-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${activeImageIdx === idx ? "border-[#b8965a]" : "border-[#eaddc7]/40 hover:border-[#b8965a]/50"
                      }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-contain bg-white p-1" />
                  </button>
                ))}
              </div>
            )}

            {/* Title & Category Box */}
            <div className="rounded-3xl border border-[#eaddc7]/50 bg-white p-6 md:p-8 space-y-3 shadow-sm">
              {product.category?.slug ? (
                <Link href={`/${product.category.slug}`} className="text-xs font-bold uppercase text-[#b8965a] tracking-wider inline-block hover:underline">
                  {product.category.name}
                </Link>
              ) : (
                <span className="text-xs font-bold uppercase text-[#b8965a] tracking-wider block">
                  {product.category?.name || "Machinery"}
                </span>
              )}
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-[#1c1917] leading-tight">
                {product.title}
              </h1>

              {product.short_description && (
                <p className="text-sm text-[#57534e] leading-relaxed whitespace-pre-line pt-1">
                  {product.short_description}
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Contact / Price Quote Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="rounded-3xl border border-[#eaddc7]/60 bg-white p-7 md:p-8 space-y-6 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-[#1c1917]">Request Price Quote</h3>
                <p className="text-xs text-[#57534e] mt-1">Get immediate pricing and machine blueprints.</p>
              </div>

              {submitted ? (
                <div className="text-center py-6 space-y-3">
                  <div className="h-10 w-10 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 mx-auto">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h4 className="font-bold text-sm">Quote Requested Successfully</h4>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    Thank you. We have received your query for &ldquo;{product.title}&rdquo;. Our team will contact you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  {submitError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs">
                      {submitError}
                    </div>
                  )}
                  <div>
                    <label className="block text-[9px] text-[#57534e] font-bold uppercase tracking-wider mb-1.5">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 text-[#1c1917] text-xs focus:outline-none focus:border-[#b8965a] transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] text-[#57534e] font-bold uppercase tracking-wider mb-1.5">Corporate Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@company.com"
                        className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 text-[#1c1917] text-xs focus:outline-none focus:border-[#b8965a] transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-[#57534e] font-bold uppercase tracking-wider mb-1.5">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91..."
                        className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 text-[#1c1917] text-xs focus:outline-none focus:border-[#b8965a] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] text-[#57534e] font-bold uppercase tracking-wider mb-1.5">Inquiry Details</label>
                    <textarea
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 text-[#1c1917] text-xs focus:outline-none focus:border-[#b8965a] transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#b8965a] hover:bg-[#a08048] text-white text-xs font-bold py-3.5 rounded-xl uppercase tracking-wider transition-all disabled:opacity-50"
                  >
                    {submitting ? "Sending Query..." : "Submit Inquiry"}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

        {/* Full-Width Redesigned Tabs Section Below Gallery & Contact Form */}
        {(() => {
          const hasGroupedDetails =
            Array.isArray(product.details) &&
            product.details.length > 0 &&
            product.details[0]?.heading !== undefined;

          const specTabs =
            Array.isArray(product.details) && product.details.length > 0
              ? (hasGroupedDetails
                  ? product.details.map((group, idx) => ({
                      id: `spec-${idx}`,
                      label: group.heading?.trim() || `Specifications ${idx + 1}`,
                      type: "specGroup",
                      items: (Array.isArray(group.items) ? group.items : []).filter(
                        (d) => (d?.key || "").trim() !== "" || (d?.value || "").trim() !== ""
                      ),
                    }))
                  : [
                      {
                        id: "spec-flat",
                        label: "Specifications",
                        type: "specGroup",
                        items: product.details.filter(
                          (d) => (d?.key || "").trim() !== "" || (d?.value || "").trim() !== ""
                        ),
                      },
                    ]
                ).filter((tab) => tab.items.length > 0)
              : [];

          const rawDesc = (product.description || "").trim();
          const hasDescription =
            rawDesc !== "" &&
            (rawDesc.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, "").trim() !== "" ||
              /<(img|table|iframe|video)\b/i.test(rawDesc));

          const validFaqs = (Array.isArray(product.faqs) ? product.faqs : []).filter(
            (f) => (f?.question || "").trim() !== "" && (f?.answer || "").trim() !== ""
          );

          const tabs = [
            ...(hasDescription
              ? [
                  {
                    id: "description",
                    label: "Detailed Description",
                    type: "description",
                  },
                ]
              : []),
            ...specTabs,
            ...(product.video && product.video.trim() !== ""
              ? [
                  {
                    id: "video",
                    label: "Demo Video",
                    type: "video",
                  },
                ]
              : []),
            ...(validFaqs.length > 0
              ? [
                  {
                    id: "faqs",
                    label: "FAQs",
                    type: "faqs",
                  },
                ]
              : []),
          ];

          if (tabs.length === 0) {
            return null;
          }

          const currentTab =
            tabs.some((t) => t.id === selectedTab) ? selectedTab : tabs[0].id;

          return (
            <section className="max-w-7xl mx-auto px-6 mt-12">
              <div className="rounded-3xl border border-[#eaddc7]/70 bg-white shadow-sm overflow-hidden">
                {/* Clean Horizontal Underline Tab Bar */}
                <div className="bg-[#faf8f5] border-b border-[#eaddc7]/60 px-4 md:px-8 pt-3 flex items-center gap-1 overflow-x-auto">
                  {tabs.map((tab) => {
                    const isActive = currentTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedTab(tab.id)}
                        className={`relative px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer rounded-t-2xl border-b-2 ${
                          isActive
                            ? "bg-white text-[#1c1917] border-[#b8965a] shadow-[0_-2px_10px_rgba(0,0,0,0.03)]"
                            : "text-[#57534e] border-transparent hover:text-[#b8965a] hover:bg-white/60"
                        }`}
                      >
                        {tab.label}
                        {tab.type === "specGroup" && (
                          <span
                            className={`ml-2 text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isActive
                                ? "bg-[#b8965a]/15 text-[#b8965a]"
                                : "bg-[#eaddc7]/40 text-[#57534e]"
                            }`}
                          >
                            {tab.items.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Full-Width Tab Content */}
                <div className="p-6 md:p-10">
                  {tabs.map((tab) => {
                    const isVisible = currentTab === tab.id;

                    if (tab.type === "specGroup") {
                      return (
                        <div key={tab.id} className={isVisible ? "block" : "hidden"}>
                          <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#eaddc7]/40">
                            <h3 className="text-base md:text-lg font-extrabold text-[#1c1917] uppercase tracking-wider">
                              {tab.label}
                            </h3>
                            <span className="text-[11px] font-bold text-[#b8965a] bg-[#b8965a]/10 px-3 py-1 rounded-full">
                              {tab.items.length} Specification{tab.items.length !== 1 ? "s" : ""}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {tab.items.map((detail, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between items-center gap-4 px-5 py-3.5 rounded-2xl bg-[#faf8f5] border border-[#eaddc7]/50 hover:border-[#b8965a]/60 transition-colors"
                              >
                                <span className="text-xs md:text-sm text-[#57534e] font-semibold">
                                  {detail.key}
                                </span>
                                <span className="text-xs md:text-sm text-[#1c1917] font-bold font-mono text-right">
                                  {detail.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    if (tab.type === "description") {
                      return (
                        <div key={tab.id} className={isVisible ? "block" : "hidden"}>
                          <div
                            className="ckeditor-content w-full overflow-hidden"
                            dangerouslySetInnerHTML={{
                              __html: product.description,
                            }}
                          />
                        </div>
                      );
                    }

                    if (tab.type === "video") {
                      return (
                        <div key={tab.id} className={isVisible ? "block" : "hidden"}>
                          <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden border border-[#eaddc7]/50 shadow-sm bg-black aspect-video">
                            <video controls className="w-full h-full">
                              <source src={product.video} type="video/mp4" />
                              Your browser does not support the video tag.
                            </video>
                          </div>
                        </div>
                      );
                    }

                    if (tab.type === "faqs") {
                      return (
                        <div key={tab.id} className={isVisible ? "block" : "hidden"}>
                          <FaqSection
                            faqs={validFaqs}
                            heading={`${product.title} - FAQs`}
                            embedded
                          />
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              </div>
            </section>
          );
        })()}
      </main>

      <div className="border-t border-[#eaddc7]/30 bg-[#faf8f5]">
        <Products />
      </div>
      <div className="border-t border-[#eaddc7]/30 bg-[#faf8f5]">
        <ContactUs />
      </div>

      <Footer />
    </div>
  );
}
