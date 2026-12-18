import { getRequestSiteOrigin } from "../../lib/seoMetadata";

export const dynamic = "force-dynamic";

export async function GET() {
  const origin = await getRequestSiteOrigin();
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  let robotsContent = `User-agent: *\nAllow: /\nDisallow: /admin/\n`;

  try {
    const res = await fetch(`${apiBaseUrl}/site-settings`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data.robots_txt && data.robots_txt.trim()) {
        robotsContent = data.robots_txt.trim() + "\n";
      }
    }
  } catch (err) {
    console.warn("Failed to load robots_txt from site-settings:", err);
  }

  if (!/^sitemap:/im.test(robotsContent)) {
    robotsContent += `Sitemap: ${origin}/sitemap.xml\n`;
  }

  return new Response(robotsContent, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
