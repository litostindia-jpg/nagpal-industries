"use client";

export const EMPTY_SEO_FIELDS = {
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  canonical_url: "",
  meta_robots: "index, follow",
  og_title: "",
  og_description: "",
  og_image: "",
  twitter_title: "",
  twitter_description: "",
  schema_markup: "",
};

export function pickSeoFields(record) {
  return {
    seo_title: record?.seo_title || "",
    seo_description: record?.seo_description || "",
    seo_keywords: record?.seo_keywords || "",
    canonical_url: record?.canonical_url || "",
    meta_robots: record?.meta_robots || "index, follow",
    og_title: record?.og_title || "",
    og_description: record?.og_description || "",
    og_image: record?.og_image || "",
    twitter_title: record?.twitter_title || "",
    twitter_description: record?.twitter_description || "",
    schema_markup: record?.schema_markup || "",
  };
}

export function appendSeoFormData(formData, seo) {
  Object.entries(seo).forEach(([key, val]) => {
    formData.append(key, val ?? "");
  });
}

export default function SeoFieldsSection({ values, onChange, schemaType = "WebPage" }) {
  const inputClass =
    "w-full text-xs text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all";
  const labelClass =
    "block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5";

  return (
    <div className="pt-6 border-t border-[#eaddc7]/50 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h4 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider">
          SEO, Social &amp; Schema Settings
        </h4>
        <span className="text-[10px] text-[#57534e]">
          Canonical URL automatically uses the current page URL if left blank
        </span>
      </div>

      {/* Basic Meta */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Meta Title</label>
          <input
            type="text"
            value={values.seo_title}
            onChange={(e) => onChange("seo_title", e.target.value)}
            placeholder="e.g. Best Corrugated Box Making Machine | Nagpal Natraj"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Meta Robots</label>
          <select
            value={values.meta_robots || "index, follow"}
            onChange={(e) => onChange("meta_robots", e.target.value)}
            className={inputClass}
          >
            <option value="index, follow">index, follow (Default)</option>
            <option value="noindex, follow">noindex, follow</option>
            <option value="index, nofollow">index, nofollow</option>
            <option value="noindex, nofollow">noindex, nofollow</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Canonical URL (Optional Override)</label>
        <input
          type="text"
          value={values.canonical_url}
          onChange={(e) => onChange("canonical_url", e.target.value)}
          placeholder="Leave blank to automatically use this page's live URL"
          className={`${inputClass} font-mono`}
        />
      </div>

      <div>
        <label className={labelClass}>Meta Keywords</label>
        <textarea
          value={values.seo_keywords}
          onChange={(e) => onChange("seo_keywords", e.target.value)}
          placeholder="e.g. machinery, packaging, carton box machine (comma separated, unlimited)"
          rows={2}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Meta Description</label>
        <textarea
          value={values.seo_description}
          onChange={(e) => onChange("seo_description", e.target.value)}
          placeholder="Write a description for search engines..."
          rows={3}
          className={inputClass}
        />
      </div>

      {/* Open Graph */}
      <div className="pt-4 border-t border-[#eaddc7]/30 space-y-4">
        <h5 className="text-xs font-bold text-[#b8965a] uppercase tracking-wider">
          Open Graph (Facebook / LinkedIn / WhatsApp)
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={labelClass}>OG Title</label>
            <input
              type="text"
              value={values.og_title}
              onChange={(e) => onChange("og_title", e.target.value)}
              placeholder="Defaults to Meta Title if empty"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>OG Image URL</label>
            <input
              type="text"
              value={values.og_image}
              onChange={(e) => onChange("og_image", e.target.value)}
              placeholder="https://... (Defaults to main image if empty)"
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>OG Description</label>
          <textarea
            value={values.og_description}
            onChange={(e) => onChange("og_description", e.target.value)}
            placeholder="Defaults to Meta Description if empty"
            rows={2}
            className={inputClass}
          />
        </div>
      </div>

      {/* Twitter Card */}
      <div className="pt-4 border-t border-[#eaddc7]/30 space-y-4">
        <h5 className="text-xs font-bold text-[#b8965a] uppercase tracking-wider">
          Twitter / X Card
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={labelClass}>Twitter Title</label>
            <input
              type="text"
              value={values.twitter_title}
              onChange={(e) => onChange("twitter_title", e.target.value)}
              placeholder="Defaults to OG / Meta Title if empty"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Twitter Description</label>
            <input
              type="text"
              value={values.twitter_description}
              onChange={(e) => onChange("twitter_description", e.target.value)}
              placeholder="Defaults to OG / Meta Description if empty"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Schema JSON-LD */}
      <div className="pt-4 border-t border-[#eaddc7]/30">
        <label className={labelClass}>Schema Markup (JSON-LD)</label>
        <textarea
          value={values.schema_markup}
          onChange={(e) => onChange("schema_markup", e.target.value)}
          placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "${schemaType}",\n  "name": "..."\n}`}
          rows={6}
          className={`${inputClass} font-mono`}
        />
        <p className="mt-1.5 text-[10px] text-[#57534e]">
          Paste valid JSON-LD (with or without &lt;script type=&quot;application/ld+json&quot;&gt; tags).
        </p>
      </div>
    </div>
  );
}
