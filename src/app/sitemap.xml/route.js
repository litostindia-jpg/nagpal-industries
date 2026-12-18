import { getRequestSiteOrigin } from "../../lib/seoMetadata";
import { getProductHref } from "../../lib/slugify";

export const dynamic = "force-dynamic";

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildUrlEntry(loc, lastmod = null, changefreq = "weekly", priority = "0.8") {
  return [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>` : null,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function GET() {
  const origin = await getRequestSiteOrigin();
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  const staticRoutes = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/about", priority: "0.8", changefreq: "monthly" },
    { path: "/products", priority: "0.9", changefreq: "weekly" },
    { path: "/blogs", priority: "0.8", changefreq: "weekly" },
    { path: "/catalogs", priority: "0.7", changefreq: "monthly" },
    { path: "/contact", priority: "0.8", changefreq: "monthly" },
  ];

  const entries = staticRoutes.map((route) =>
    buildUrlEntry(`${origin}${route.path}`, null, route.changefreq, route.priority)
  );

  try {
    const [catsRes, prodsRes, blogsRes] = await Promise.all([
      fetch(`${apiBaseUrl}/categories`, { cache: "no-store" }).catch(() => null),
      fetch(`${apiBaseUrl}/products`, { cache: "no-store" }).catch(() => null),
      fetch(`${apiBaseUrl}/blogs`, { cache: "no-store" }).catch(() => null),
    ]);

    if (catsRes && catsRes.ok) {
      const categories = await catsRes.json();
      if (Array.isArray(categories)) {
        categories.forEach((cat) => {
          if (cat?.slug) {
            const lastmod = cat.updated_at ? new Date(cat.updated_at).toISOString() : null;
            entries.push(
              buildUrlEntry(`${origin}/${cat.slug}`, lastmod, "weekly", "0.8")
            );
          }
        });
      }
    }

    if (prodsRes && prodsRes.ok) {
      const products = await prodsRes.json();
      if (Array.isArray(products)) {
        products.forEach((prod) => {
          if (prod?.slug) {
            const lastmod = prod.updated_at ? new Date(prod.updated_at).toISOString() : null;
            entries.push(
              buildUrlEntry(`${origin}${getProductHref(prod)}`, lastmod, "weekly", "0.9")
            );
          }
        });
      }
    }

    if (blogsRes && blogsRes.ok) {
      const blogs = await blogsRes.json();
      if (Array.isArray(blogs)) {
        blogs.forEach((blog) => {
          if (blog?.slug) {
            const lastmod = blog.updated_at ? new Date(blog.updated_at).toISOString() : null;
            entries.push(
              buildUrlEntry(`${origin}/blogs/${blog.slug}`, lastmod, "weekly", "0.7")
            );
          }
        });
      }
    }
  } catch (err) {
    console.warn("Failed to populate dynamic sitemap entries:", err);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
