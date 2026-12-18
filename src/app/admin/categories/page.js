"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { toSlug, sanitizeSlugInput } from "../../../lib/slugify";
import SeoFieldsSection, {
  EMPTY_SEO_FIELDS,
  pickSeoFields,
  appendSeoFormData,
} from "../../../components/admin/SeoFieldsSection";
import FaqFieldsSection, {
  pickFaqs,
  appendFaqsFormData,
} from "../../../components/admin/FaqFieldsSection";

const CKEditor4 = dynamic(() => import("../../../components/CKEditor4"), {
  ssr: false,
  loading: () => (
    <div className="h-[250px] bg-gray-50 border border-[#eaddc7] rounded-xl flex items-center justify-center text-xs text-gray-400">
      Loading editor...
    </div>
  ),
});

export default function AdminCategories() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [editCategory, setEditCategory] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [seo, setSeo] = useState(EMPTY_SEO_FIELDS);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [logoExists, setLogoExists] = useState(true);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${apiBaseUrl}/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    const storedToken = localStorage.getItem("admin_token");
    if (!storedToken) {
      router.push("/admin");
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/categories`);
        if (res.ok && !cancelled) {
          setCategories(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    load();

    return () => {
      cancelled = true;
    };
  }, [router, apiBaseUrl]);

  const resetForm = () => {
    setName("");
    setSlug("");
    setSlugEdited(false);
    setTitle("");
    setDescription("");
    setImageFiles([]);
    setExistingImages([]);
    setFaqs([]);
    setSeo(EMPTY_SEO_FIELDS);
    setEditCategory(null);
    setIsFormOpen(false);
  };

  const startCreate = () => {
    setErrorMessage("");
    setSuccessMessage("");
    resetForm();
    setIsFormOpen(true);
  };

  const startEdit = (cat) => {
    setErrorMessage("");
    setSuccessMessage("");
    setEditCategory(cat);
    setName(cat.name || "");
    setSlug(cat.slug || "");
    setSlugEdited(true);
    setTitle(cat.title || "");
    setDescription(cat.description || "");
    setExistingImages(
      Array.isArray(cat.images) && cat.images.length > 0
        ? cat.images
        : cat.image
          ? [cat.image]
          : []
    );
    setImageFiles([]);
    setFaqs(pickFaqs(cat));
    setSeo(pickSeoFields(cat));
    setIsFormOpen(true);
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const formData = new FormData();
    formData.append("name", name);
    formData.append("slug", slug);
    formData.append("title", title);
    formData.append("description", description);
    appendFaqsFormData(formData, faqs);
    appendSeoFormData(formData, seo);

    for (let i = 0; i < imageFiles.length; i++) {
      formData.append("images[]", imageFiles[i]);
    }

    if (editCategory) {
      formData.append("existing_images", JSON.stringify(existingImages));
    }

    const endpoint = editCategory
      ? `${apiBaseUrl}/categories/${editCategory.id}`
      : `${apiBaseUrl}/categories`;

    const storedToken = localStorage.getItem("admin_token");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${storedToken}`,
        },
        body: formData,
      });
      const data = await res.json();

      if (res.ok) {
        setSuccessMessage(editCategory ? "Category updated!" : "Category created!");
        resetForm();
        fetchCategories();
      } else {
        setErrorMessage(data.message || "Failed to save category.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    const storedToken = localStorage.getItem("admin_token");
    try {
      const res = await fetch(`${apiBaseUrl}/categories/${id}`, {
        method: "DELETE",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${storedToken}`,
        },
      });

      if (res.ok) {
        setSuccessMessage("Category deleted.");
        fetchCategories();
      } else {
        setErrorMessage("Failed to delete category.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin h-8 w-8 text-[#b8965a] rounded-full border-4 border-t-transparent border-[#b8965a]/20"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#1c1917] flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-white/10 bg-[#1c1917] flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10 flex items-center gap-3 text-white">
          <div className="h-9 w-9 rounded-xl border border-[#eaddc7] p-0.5 flex items-center justify-center bg-white">
            {logoExists ? (
              <img src="/logo.png" alt="Logo" className="h-full w-full object-contain" onError={() => setLogoExists(false)} />
            ) : (
              <div className="h-full w-full bg-[#b8965a]/10 rounded-xl flex items-center justify-center font-black text-[10px] text-[#b8965a]">N</div>
            )}
          </div>
          <div>
            <h2 className="font-bold tracking-tight text-sm uppercase">Nagpal Natraj</h2>
            <p className="text-[9px] text-[#b8965a] font-bold uppercase tracking-wider">Administrator</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <a href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">
            Dashboard
          </a>
          <a href="/admin/home" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">
            Home Page
          </a>
          <a href="/admin/about" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">
            About Us Page
          </a>
          <a href="/admin/categories" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#b8965a]/10 text-[#b8965a] text-sm font-semibold border border-[#b8965a]/20 transition-all">
            Categories
          </a>
          <a href="/admin/products" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">
            Products
          </a>
          <a href="/admin/blog-categories" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">Blog Categories</a>
          <a href="/admin/blogs" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">Blogs</a>
          <a href="/admin/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">
            Site Settings
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-white overflow-auto">
        <header className="h-16 border-b border-[#eaddc7]/40 px-8 flex items-center justify-between shrink-0 bg-white/90 backdrop-blur-md sticky top-0 z-40">
          <h1 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider">
            {isFormOpen ? (editCategory ? "Edit Category" : "Add New Category") : "Manage Categories"}
          </h1>
          {isFormOpen ? (
            <button
              type="button"
              onClick={resetForm}
              className="bg-[#faf8f5] hover:bg-zinc-100 border border-[#eaddc7] text-[#57534e] text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition-all"
            >
              &larr; Back to Categories
            </button>
          ) : (
            <button
              type="button"
              onClick={startCreate}
              className="bg-[#b8965a] hover:bg-[#a08048] text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition-all shadow-sm"
            >
              + Add Category
            </button>
          )}
        </header>

        <div className="flex-1 p-8 w-full flex flex-col gap-6">
          {errorMessage && <div className="p-3 text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl">{errorMessage}</div>}
          {successMessage && <div className="p-3 text-xs text-teal-600 bg-teal-50 border border-teal-100 rounded-xl">{successMessage}</div>}

          {!isFormOpen ? (
            /* List Panel */
            <div className="w-full space-y-6">
              <div className="rounded-3xl border border-[#eaddc7]/50 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider mb-4">Categories List</h3>

                <div className="divide-y divide-[#eaddc7]/30">
                  {categories.length > 0 ? (
                    categories.map((cat) => {
                      const thumb = (Array.isArray(cat.images) && cat.images[0]) || cat.image;
                      return (
                        <div key={cat.id} className="py-4 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            {thumb ? (
                              <img src={thumb} alt={cat.name} className="h-12 w-12 rounded-xl object-cover bg-gray-50 border border-[#eaddc7]/40 shrink-0" />
                            ) : (
                              <div className="h-12 w-12 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-400 shrink-0">N/A</div>
                            )}
                            <div className="min-w-0">
                              <h4 className="font-semibold text-xs text-[#1c1917] truncate">{cat.name}</h4>
                              {cat.title && (
                                <p className="text-[11px] text-[#57534e] truncate">{cat.title}</p>
                              )}
                              <span className="text-[10px] font-mono text-zinc-400 block truncate">
                                /{cat.slug} &bull; {cat.products_count ?? 0} products
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => startEdit(cat)}
                              className="px-3 py-1.5 border border-[#eaddc7] text-[#b8965a] text-[10px] font-bold rounded-lg hover:bg-[#faf8f5]"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(cat.id)}
                              className="px-3 py-1.5 border border-red-200 text-red-500 text-[10px] font-bold rounded-lg hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-zinc-400 py-8 text-center">No categories created yet.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Full-Width Form */
            <div className="w-full rounded-3xl border border-[#eaddc7]/50 bg-white p-6 md:p-8 shadow-sm">
              <div className="pb-4 mb-6 border-b border-[#eaddc7]/40 flex justify-between items-center">
                <h3 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider">
                  {editCategory ? "Edit Category" : "Add New Category"}
                </h3>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-[#57534e] hover:text-[#1c1917] transition-colors"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleCreateOrUpdate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Category Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        const nextName = e.target.value;
                        setName(nextName);
                        if (!slugEdited) {
                          setSlug(toSlug(nextName));
                        }
                      }}
                      placeholder="e.g. Corrugating Machinery"
                      className="w-full text-xs text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Slug (URL path)</label>
                    <input
                      type="text"
                      required
                      value={slug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setSlug(sanitizeSlugInput(e.target.value));
                      }}
                      placeholder="e.g. corrugating-machinery"
                      className="w-full text-xs font-mono text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Category Page Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. High-Speed Corrugated Box Making Machines"
                      className="w-full text-xs text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Upload Category Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setImageFiles(Array.from(e.target.files))}
                    className="w-full text-xs text-[#57534e] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#eaddc7] file:text-[10px] file:font-semibold file:bg-[#faf8f5] cursor-pointer"
                  />
                  {editCategory && existingImages.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <span className="block text-[9px] text-[#57534e] font-bold uppercase tracking-wide">Active Images (Click &times; to delete):</span>
                      <div className="flex flex-wrap gap-3">
                        {existingImages.map((img, idx) => (
                          <div key={idx} className="relative group">
                            <img src={img} alt={`Category ${idx + 1}`} className="h-16 w-16 object-cover border border-[#eaddc7] rounded-xl" />
                            <button
                              type="button"
                              onClick={() => setExistingImages(existingImages.filter((_, i) => i !== idx))}
                              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-[10px] leading-none hover:bg-red-600 shadow"
                            >
                              &times;
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {imageFiles.length > 0 && (
                    <p className="mt-2 text-[10px] text-[#b8965a] font-semibold">
                      {imageFiles.length} new image{imageFiles.length > 1 ? "s" : ""} selected for upload
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Category Content</label>
                  <CKEditor4
                    key={editCategory ? `cat-edit-${editCategory.id}` : "cat-new"}
                    id={editCategory ? `category-editor-${editCategory.id}` : "category-editor-new"}
                    value={description}
                    onChange={setDescription}
                  />
                </div>

                <FaqFieldsSection
                  faqs={faqs}
                  onChange={setFaqs}
                  title="Category FAQs"
                />

                <SeoFieldsSection
                  values={seo}
                  onChange={(field, val) => setSeo((prev) => ({ ...prev, [field]: val }))}
                  schemaType="CollectionPage"
                />

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#b8965a] hover:bg-[#a08048] text-white text-xs font-semibold px-8 py-3 rounded-xl transition-all disabled:opacity-50"
                  >
                    {saving ? "Saving..." : editCategory ? "Update Category" : "Create Category"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 bg-[#faf8f5] border border-[#eaddc7] text-[#57534e] text-xs font-semibold rounded-xl hover:bg-zinc-100 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
