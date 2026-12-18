"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import ContactUs from "../../../components/ContactUs";
import FaqSection from "../../../components/FaqSection";
import { submitInquiryEmail } from "../../../lib/sendInquiry";

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sidebar Contact Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  const apiHost = apiBaseUrl.replace(/\/api$/, "");

  useEffect(() => {
    const fetchBlogAndRelated = async () => {
      try {
        const [blogRes, allRes] = await Promise.all([
          fetch(`${apiBaseUrl}/blogs?slug=${encodeURIComponent(slug)}`),
          fetch(`${apiBaseUrl}/blogs`).catch(() => null),
        ]);

        let currentBlog = null;
        if (blogRes.ok) {
          const data = await blogRes.json();
          currentBlog = Array.isArray(data) ? data[0] || null : data;
          setBlog(currentBlog);
        }

        if (allRes && allRes.ok && currentBlog) {
          const allBlogs = await allRes.json();
          if (Array.isArray(allBlogs)) {
            const others = allBlogs.filter((b) => b.id !== currentBlog.id);
            const sameCat = others.filter(
              (b) => currentBlog.blog_category_id && b.blog_category_id === currentBlog.blog_category_id
            );
            const otherCat = others.filter(
              (b) => !currentBlog.blog_category_id || b.blog_category_id !== currentBlog.blog_category_id
            );
            setRelatedBlogs([...sameCat, ...otherCat].slice(0, 4));
          }
        }
      } catch (err) {
        console.error("Failed to load blog details.", err);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchBlogAndRelated();
    }
  }, [slug, apiBaseUrl]);

  const handleSidebarInquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      await submitInquiryEmail({
        name,
        email,
        phone,
        machine: blog?.title ? `Blog: ${blog.title}` : "Blog Inquiry",
        message,
        source: "blog_sidebar_form",
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setSubmitError(err.message || "Failed to send inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const resolveImageUrl = (imgPath) => {
    if (!imgPath) return "";
    return imgPath.startsWith("http") ? imgPath : `${apiHost}${imgPath}`;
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

  if (!blog) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col justify-between">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-32 text-center space-y-4">
          <h2 className="text-2xl font-black text-[#1c1917]">Blog Not Found</h2>
          <p className="text-sm text-[#57534e]">The article you are looking for might have been removed or renamed.</p>
          <Link href="/blogs" className="inline-block px-6 py-3 bg-[#b8965a] text-white text-xs font-bold rounded-xl uppercase tracking-wider">
            Back to Blogs
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c1917] flex flex-col font-sans selection:bg-[#b8965a] selection:text-white">
      <Header />

      <main className="flex-1 pt-28 lg:pt-32 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-10 items-start">

            {/* Left Column: Featured Image + Heading + Content + FAQs */}
            <div className="w-full lg:w-[65%] space-y-6">
              {blog.image && (
                <div className="rounded-3xl overflow-hidden shadow-sm border border-[#eaddc7]/40 bg-white p-2">
                  <img
                    src={resolveImageUrl(blog.image)}
                    alt={blog.title}
                    className="w-full h-auto object-contain mx-auto rounded-2xl"
                  />
                </div>
              )}

              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-[#eaddc7]/40 space-y-3">
                {blog.category && (
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#b8965a] bg-[#b8965a]/10 px-3 py-1 rounded-full inline-block">
                    {blog.category.name}
                  </span>
                )}
                <h1 className="text-xl md:text-2xl lg:text-3xl font-extrabold leading-snug text-[#1c1917] tracking-tight">
                  {blog.title}
                </h1>
                <div className="flex items-center gap-3 text-xs font-medium text-zinc-500 pt-1">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {new Date(blog.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </div>
                  <div className="w-1 h-1 rounded-full bg-zinc-300"></div>
                  <div>Nagpal Industries</div>
                </div>
              </div>

              <div
                className="ckeditor-content bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-[#eaddc7]/30 overflow-hidden"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              <FaqSection
                faqs={blog.faqs}
                heading={`${blog.title} - FAQs`}
                embedded
              />
            </div>

            {/* Right Sidebar: Contact Form + Related Blogs */}
            <aside className="w-full lg:w-[35%] lg:sticky lg:top-24 space-y-8">
              {/* Contact Form Card */}
              <div className="bg-white p-6 md:p-7 rounded-3xl shadow-sm border border-[#eaddc7]/50 space-y-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#b8965a]">
                    Get in Touch
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1c1917] mt-1">
                    Request a Free Quote
                  </h3>
                  <p className="text-xs text-[#57534e] mt-1">
                    Have questions about our machinery? Send us your requirement.
                  </p>
                </div>

                {submitted ? (
                  <div className="text-center py-6 space-y-3 bg-[#faf8f5] rounded-2xl p-4 border border-[#eaddc7]/40">
                    <div className="h-10 w-10 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 mx-auto">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h4 className="font-bold text-sm text-[#1c1917]">Inquiry Sent!</h4>
                    <p className="text-xs text-[#57534e]">
                      Thank you for reaching out. Our team will contact you shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="text-[11px] font-bold text-[#b8965a] hover:underline"
                    >
                      Send another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSidebarInquiry} className="space-y-3.5">
                    {submitError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs">
                        {submitError}
                      </div>
                    )}
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-2.5 text-xs text-[#1c1917] focus:outline-none focus:border-[#b8965a]"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-2.5 text-xs text-[#1c1917] focus:outline-none focus:border-[#b8965a]"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-2.5 text-xs text-[#1c1917] focus:outline-none focus:border-[#b8965a]"
                    />
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your requirement..."
                      className="w-full bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-2.5 text-xs text-[#1c1917] focus:outline-none focus:border-[#b8965a] resize-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#b8965a] hover:bg-[#a08048] text-white text-xs font-bold uppercase tracking-wider py-3 rounded-xl transition-all disabled:opacity-50"
                    >
                      {submitting ? "Sending..." : "Submit Inquiry"}
                    </button>
                  </form>
                )}
              </div>

              {/* Related Blogs Card */}
              <div className="bg-white p-6 md:p-7 rounded-3xl shadow-sm border border-[#eaddc7]/50 space-y-4">
                <div className="flex items-center justify-between border-b border-[#eaddc7]/40 pb-3">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#1c1917]">
                    Related Blogs
                  </h3>
                  <Link href="/blogs" className="text-[11px] font-bold text-[#b8965a] hover:underline">
                    View All
                  </Link>
                </div>

                {relatedBlogs.length > 0 ? (
                  <div className="space-y-4">
                    {relatedBlogs.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/blogs/${rel.slug}`}
                        className="flex items-center gap-3.5 group"
                      >
                        <div className="h-16 w-20 rounded-xl overflow-hidden bg-white p-1 border border-[#eaddc7]/40 shrink-0">
                          {rel.image ? (
                            <img
                              src={resolveImageUrl(rel.image)}
                              alt={rel.title}
                              className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-[10px] font-bold text-zinc-400">
                              Blog
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          {rel.category && (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#b8965a] block">
                              {rel.category.name}
                            </span>
                          )}
                          <h4 className="text-xs font-bold text-[#1c1917] group-hover:text-[#b8965a] transition-colors line-clamp-2 leading-snug">
                            {rel.title}
                          </h4>
                          <span className="text-[10px] text-zinc-400 block">
                            {new Date(rel.created_at).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400 py-2">No related blogs found.</p>
                )}
              </div>
            </aside>

          </div>
        </div>
      </main>

      {/* Main Contact Form Section */}
      <div className="bg-[#faf8f5]">
        <ContactUs />
      </div>

      <Footer />
    </div>
  );
}
