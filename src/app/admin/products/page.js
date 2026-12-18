"use client";

import { useState, useEffect } from "react";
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

export default function AdminProducts() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoExists, setLogoExists] = useState(true);

  // Lists
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editProduct, setEditProduct] = useState(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [seo, setSeo] = useState(EMPTY_SEO_FIELDS);
  const [imageFiles, setImageFiles] = useState([]); // Array of File objects
  const [existingImages, setExistingImages] = useState([]); // Paths to keep
  const [videoFile, setVideoFile] = useState(null);
  const [currentVideoPath, setCurrentVideoPath] = useState("");
  const [removeVideo, setRemoveVideo] = useState(false);

  // Specs points grouped: [{"heading": "", "items": [{"key": "", "value": ""}]}]
  const [details, setDetails] = useState([{ heading: "", items: [{ key: "", value: "" }] }]);
  const [faqs, setFaqs] = useState([]);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  useEffect(() => {
    const storedToken = localStorage.getItem("admin_token");
    const storedUser = localStorage.getItem("admin_user");

    if (!storedToken) {
      router.push("/admin");
      return;
    }

    setToken(storedToken);
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    fetchInitialData();
  }, [router]);

  const fetchInitialData = async () => {
    try {
      const [catsRes, prodsRes] = await Promise.all([
        fetch(`${apiBaseUrl}/categories`),
        fetch(`${apiBaseUrl}/products`)
      ]);

      if (catsRes.ok) setCategories(await catsRes.json());
      if (prodsRes.ok) setProducts(await prodsRes.json());

      setLoading(false);
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to load initial configuration data.");
      setLoading(false);
    }
  };

  // Specs point helpers (Nested)
  const addSpecGroup = () => {
    setDetails([...details, { heading: "", items: [{ key: "", value: "" }] }]);
  };

  const removeSpecGroup = (groupIdx) => {
    setDetails(details.filter((_, i) => i !== groupIdx));
  };

  const updateSpecGroupHeading = (groupIdx, val) => {
    const updated = [...details];
    updated[groupIdx].heading = val;
    setDetails(updated);
  };

  const addSpecItem = (groupIdx) => {
    const updated = [...details];
    updated[groupIdx].items.push({ key: "", value: "" });
    setDetails(updated);
  };

  const removeSpecItem = (groupIdx, itemIdx) => {
    const updated = [...details];
    updated[groupIdx].items = updated[groupIdx].items.filter((_, i) => i !== itemIdx);
    setDetails(updated);
  };

  const updateSpecItem = (groupIdx, itemIdx, field, val) => {
    const updated = [...details];
    updated[groupIdx].items[itemIdx][field] = val;
    setDetails(updated);
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (!categoryId) {
      setErrorMessage("Please select a category.");
      setSaving(false);
      return;
    }

    const formData = new FormData();
    formData.append("category_id", categoryId);
    formData.append("title", title);
    formData.append("slug", slug);
    formData.append("short_description", shortDescription);
    formData.append("description", description);
    appendSeoFormData(formData, seo);

    // Filter blank spec points
    const filteredDetails = details.map(group => {
      const filteredItems = group.items.filter(pt => pt.key.trim() !== "" && pt.value.trim() !== "");
      return { heading: group.heading, items: filteredItems };
    }).filter(group => group.heading.trim() !== "" || group.items.length > 0);
    
    formData.append("details", JSON.stringify(filteredDetails));
    appendFaqsFormData(formData, faqs);

    // Append multiple files
    for (let i = 0; i < imageFiles.length; i++) {
      formData.append("images[]", imageFiles[i]);
    }

    if (videoFile) {
      formData.append("video", videoFile);
    }

    if (editProduct) {
      formData.append("existing_images", JSON.stringify(existingImages));
      formData.append("remove_video", removeVideo ? "1" : "0");
    }

    const endpoint = editProduct
      ? `${apiBaseUrl}/products/${editProduct.id}`
      : `${apiBaseUrl}/products`;

    try {
      const res = await fetch(endpoint, {
        method: "POST", // POST for multipart data updates
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMessage(editProduct ? "Product updated!" : "Product created!");
        resetForm();
        fetchInitialData();
      } else {
        setErrorMessage(data.message || "Failed to save product.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("An error occurred during submission.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setCategoryId("");
    setTitle("");
    setSlug("");
    setSlugEdited(false);
    setShortDescription("");
    setDescription("");
    setSeo(EMPTY_SEO_FIELDS);
    setImageFiles([]);
    setExistingImages([]);
    setVideoFile(null);
    setCurrentVideoPath("");
    setRemoveVideo(false);
    setDetails([{ heading: "", items: [{ key: "", value: "" }] }]);
    setFaqs([]);
    setEditProduct(null);
    setIsFormOpen(false);
  };

  const startEdit = (prod) => {
    setErrorMessage("");
    setSuccessMessage("");
    setEditProduct(prod);
    setCategoryId(prod.category_id);
    setTitle(prod.title);
    setSlug(prod.slug || "");
    setSlugEdited(true);
    setShortDescription(prod.short_description || "");
    setDescription(prod.description || "");
    setSeo(pickSeoFields(prod));
    setExistingImages(prod.images || []);
    setCurrentVideoPath(prod.video || "");
    setRemoveVideo(false);
    
    // Handle old details format
    let loadedDetails = [{ heading: "", items: [{ key: "", value: "" }] }];
    if (prod.details && prod.details.length > 0) {
      if (prod.details[0].heading !== undefined) {
        loadedDetails = prod.details; // New format
      } else if (prod.details[0].key !== undefined) {
        loadedDetails = [{ heading: "General Specifications", items: prod.details }]; // Old format fallback
      }
    }
    setDetails(loadedDetails);
    setFaqs(pickFaqs(prod));

    setImageFiles([]);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`${apiBaseUrl}/products/${id}`, {
        method: "DELETE",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setSuccessMessage("Product deleted successfully.");
        fetchInitialData();
      } else {
        setErrorMessage("Failed to delete product.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("An error occurred during deletion.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-[#b8965a]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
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
          <a href="/admin/categories" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#292524] text-zinc-400 hover:text-white text-sm font-semibold transition-all">
            Categories
          </a>
          <a href="/admin/products" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#b8965a]/10 text-[#b8965a] text-sm font-semibold border border-[#b8965a]/20 transition-all">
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
            {isFormOpen ? (editProduct ? "Edit Product" : "Add New Product") : "Manage Products"}
          </h1>
          {isFormOpen ? (
            <button
              type="button"
              onClick={resetForm}
              className="bg-[#faf8f5] hover:bg-zinc-100 border border-[#eaddc7] text-[#57534e] text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition-all"
            >
              &larr; Back to Products
            </button>
          ) : (
            <button
              type="button"
              onClick={() => { setErrorMessage(""); setSuccessMessage(""); resetForm(); setIsFormOpen(true); }}
              className="bg-[#b8965a] hover:bg-[#a08048] text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition-all shadow-sm"
            >
              + Add Product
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
                <h3 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider mb-4">Products List</h3>

                <div className="divide-y divide-[#eaddc7]/30">
                  {products.length > 0 ? (
                    products.map((prod) => (
                      <div key={prod.id} className="py-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          {prod.images && prod.images.length > 0 ? (
                            <img src={prod.images[0]} alt={prod.title} className="h-12 w-12 rounded-xl object-cover bg-gray-50 border border-[#eaddc7]/40" />
                          ) : (
                            <div className="h-12 w-12 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-400">N/A</div>
                          )}
                          <div className="min-w-0">
                            <h4 className="font-semibold text-xs text-[#1c1917] truncate">{prod.title}</h4>
                            <span className="text-[10px] font-mono text-zinc-400 block truncate">
                              Category: <span className="text-[#b8965a] font-bold">{prod.category?.name || "Uncategorized"}</span> &bull; /{prod.slug}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => startEdit(prod)}
                            className="px-3 py-1.5 border border-[#eaddc7] text-[#b8965a] text-[10px] font-bold rounded-lg hover:bg-[#faf8f5]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(prod.id)}
                            className="px-3 py-1.5 border border-red-200 text-red-500 text-[10px] font-bold rounded-lg hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-400 py-8 text-center">No products created yet.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Full-Width Form */
            <div className="w-full rounded-3xl border border-[#eaddc7]/50 bg-white p-6 md:p-8 shadow-sm">
              <div className="pb-4 mb-6 border-b border-[#eaddc7]/40 flex justify-between items-center">
                <h3 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider">
                  {editProduct ? "Edit Product" : "Add New Product"}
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
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Select Category</label>
                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full text-xs text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all"
                    >
                      <option value="">-- Choose Category --</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Product Title</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => {
                        const nextTitle = e.target.value;
                        setTitle(nextTitle);
                        if (!slugEdited) {
                          setSlug(toSlug(nextTitle));
                        }
                      }}
                      placeholder="e.g. Heavy Duty Sheet Pasting Machine"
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
                      placeholder="e.g. heavy-duty-sheet-pasting-machine"
                      className="w-full text-xs font-mono text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Multiple Product Images (Upload)</label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => setImageFiles(Array.from(e.target.files))}
                      className="w-full text-xs text-[#57534e] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#eaddc7] file:text-[10px] file:font-semibold file:bg-[#faf8f5] cursor-pointer"
                    />
                    {editProduct && existingImages.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <span className="block text-[9px] text-[#57534e] font-bold uppercase tracking-wide">Active Images (Click to delete):</span>
                        <div className="flex flex-wrap gap-2">
                          {existingImages.map((img, idx) => (
                            <div key={idx} className="relative group">
                              <img src={img} className="h-12 w-12 object-cover border rounded-xl" />
                              <button
                                type="button"
                                onClick={() => setExistingImages(existingImages.filter((_, i) => i !== idx))}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 text-[8px] leading-none hover:bg-red-600 shadow"
                              >
                                &times;
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Product Demo Video (Upload)</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files[0])}
                      className="w-full text-xs text-[#57534e] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#eaddc7] file:text-[10px] file:font-semibold file:bg-[#faf8f5] cursor-pointer"
                    />
                    {currentVideoPath && (
                      <div className="mt-2 flex items-center gap-3">
                        <span className="text-[9px] text-zinc-400 truncate max-w-xs">Active: {currentVideoPath.split('/').pop()}</span>
                        <label className="flex items-center gap-1.5 text-[9px] font-bold text-red-500 cursor-pointer">
                          <input type="checkbox" checked={removeVideo} onChange={(e) => setRemoveVideo(e.target.checked)} className="rounded" />
                          Delete Video
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Short Description</label>
                  <textarea
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Write a concise summary shown above specifications and on product cards..."
                    rows={3}
                    className="w-full text-xs text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-4 py-3 focus:outline-none focus:border-[#b8965a] transition-all"
                  />
                </div>

                {/* Specs points "Add More" block with Headings */}
                <div>
                  <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-3">Product Specs & Features</label>
                  <div className="space-y-6">
                    {details.map((group, groupIdx) => (
                      <div key={groupIdx} className="p-4 border border-[#eaddc7]/60 bg-white rounded-2xl relative shadow-sm">
                        {details.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSpecGroup(groupIdx)}
                            className="absolute -top-3 -right-3 h-7 w-7 rounded-full bg-red-100 hover:bg-red-500 text-red-600 hover:text-white flex items-center justify-center font-bold text-sm shadow transition-colors"
                          >
                            &times;
                          </button>
                        )}
                        
                        <div className="mb-4">
                          <input
                            type="text"
                            value={group.heading}
                            onChange={(e) => updateSpecGroupHeading(groupIdx, e.target.value)}
                            placeholder="Section Heading (e.g. Technical Specifications)"
                            className="w-full text-xs font-bold text-[#1c1917] bg-[#faf8f5] border-b-2 border-transparent focus:border-[#b8965a] pb-2 focus:outline-none transition-colors"
                          />
                        </div>

                        <div className="space-y-3">
                          {group.items.map((item, itemIdx) => (
                            <div key={itemIdx} className="flex gap-2 items-center group/item">
                              <input
                                type="text"
                                value={item.key}
                                onChange={(e) => updateSpecItem(groupIdx, itemIdx, "key", e.target.value)}
                                placeholder="e.g. Voltage"
                                className="w-1/3 text-[11px] text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#b8965a]"
                              />
                              <input
                                type="text"
                                value={item.value}
                                onChange={(e) => updateSpecItem(groupIdx, itemIdx, "value", e.target.value)}
                                placeholder="e.g. 220-380 Volt"
                                className="flex-1 text-[11px] text-[#1c1917] bg-[#faf8f5] border border-[#eaddc7] rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#b8965a]"
                              />
                              {group.items.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeSpecItem(groupIdx, itemIdx)}
                                  className="text-red-400 hover:text-red-600 font-bold text-lg px-2 opacity-0 group-hover/item:opacity-100 transition-opacity"
                                >
                                  &times;
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addSpecItem(groupIdx)}
                            className="text-[9px] bg-[#faf8f5] border border-[#eaddc7] text-[#b8965a] px-3 py-1.5 rounded-lg font-bold hover:bg-white transition-all uppercase tracking-wider mt-2"
                          >
                            + Add Spec Point
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addSpecGroup}
                      className="w-full border-2 border-dashed border-[#eaddc7] text-[#57534e] hover:border-[#b8965a] hover:text-[#b8965a] text-[10px] font-bold uppercase tracking-widest py-4 rounded-2xl transition-all"
                    >
                      + Add New Specs Section
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-[#57534e] font-bold uppercase tracking-wide mb-1.5">Detailed Description</label>
                  <CKEditor4
                    key={editProduct ? `edit-${editProduct.id}` : "new"}
                    id={editProduct ? `product-editor-${editProduct.id}` : "product-editor-new"}
                    value={description}
                    onChange={setDescription}
                  />
                </div>

                <FaqFieldsSection
                  faqs={faqs}
                  onChange={setFaqs}
                  title="Product FAQs"
                />

                <SeoFieldsSection
                  values={seo}
                  onChange={(field, val) => setSeo((prev) => ({ ...prev, [field]: val }))}
                  schemaType="Product"
                />

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#b8965a] hover:bg-[#a08048] text-white text-xs font-semibold px-8 py-3 rounded-xl transition-all disabled:opacity-50"
                  >
                    {saving ? "Saving..." : editProduct ? "Update Product" : "Create Product"}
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

