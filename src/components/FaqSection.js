"use client";

import { useState } from "react";

export default function FaqSection({
  faqs = [],
  heading = "Frequently Asked Questions",
  subheading = "Find answers to common questions.",
  theme = "light",
  embedded = false,
}) {
  const validFaqs = (Array.isArray(faqs) ? faqs : []).filter(
    (item) => (item?.question || "").trim() !== "" && (item?.answer || "").trim() !== ""
  );

  const [openIndex, setOpenIndex] = useState(0);

  if (validFaqs.length === 0) {
    return null;
  }

  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: validFaqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  });

  const isDark = theme === "dark";

  const content = (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqSchema }}
      />
      <div className={embedded ? "space-y-6" : "max-w-4xl mx-auto space-y-8"}>
        <div className={embedded ? "space-y-2" : "text-center space-y-2"}>
          <span className="text-xs font-bold uppercase text-[#b8965a] tracking-wider">
            FAQ
          </span>
          <h3
            className={`text-2xl md:text-3xl font-extrabold tracking-tight ${
              isDark ? "text-white" : "text-[#1c1917]"
            }`}
          >
            {heading}
          </h3>
          {subheading && (
            <p className={`text-sm ${isDark ? "text-zinc-400" : "text-[#57534e]"}`}>
              {subheading}
            </p>
          )}
        </div>

        <div className="space-y-3">
          {validFaqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all ${
                  isDark
                    ? "bg-[#151515] border-white/10"
                    : "bg-white border-[#eaddc7]/60 shadow-sm"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span
                    className={`text-sm font-bold leading-snug ${
                      isDark ? "text-white" : "text-[#1c1917]"
                    }`}
                  >
                    {item.question}
                  </span>
                  <span
                    className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-sm font-bold transition-transform ${
                      isOpen
                        ? "bg-[#b8965a] text-white rotate-45"
                        : isDark
                          ? "bg-white/10 text-zinc-300"
                          : "bg-[#faf8f5] text-[#b8965a] border border-[#eaddc7]"
                    }`}
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div
                    className={`px-6 pb-5 pt-1 text-sm leading-relaxed whitespace-pre-line border-t ${
                      isDark
                        ? "text-zinc-300 border-white/10"
                        : "text-[#57534e] border-[#eaddc7]/30"
                    }`}
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div className="w-full">{content}</div>;
  }

  return (
    <section
      className={`py-16 px-6 ${
        isDark ? "bg-[#0a0a0a]" : "bg-[#faf8f5] border-t border-[#eaddc7]/30"
      }`}
    >
      {content}
    </section>
  );
}
