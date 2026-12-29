import { getPhoto, openOriginal, openThumbnail } from "@/lib/drive";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const WIDTHS = [480, 1600];

export async function GET(request, { params }) {
  const { id } = await params;
  const query = new URL(request.url).searchParams;
  try {
    const file = await getPhoto(id);

    if (query.has("download")) {
      const res = await openOriginal(id);
      const ascii = file.name.replace(/[^\x20-\x7e]|["\\]/g, "_");
      const headers = {
        "Content-Type": file.mimeType,
        "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      };
      if (file.size) headers["Content-Length"] = file.size;
      return new Response(res.body, { headers });
    }

    const asked = Number(query.get("w"));
    const res = await openThumbnail(file, WIDTHS.includes(asked) ? asked : WIDTHS[0]);
    return new Response(res.body, {
      headers: {
        "Content-Type": res.headers.get("content-type") || file.mimeType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch (error) {
    if (error.status !== 404) console.error(error);
    return new Response("Photo not available", { status: error.status || 502 });
  }
}
