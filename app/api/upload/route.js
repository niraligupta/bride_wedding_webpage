import { MAX_FILE_MB, MAX_UPLOAD } from "@/lib/wedding";
import { createUpload, folderOf, isConfigured } from "@/lib/drive";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const fail = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail("Upload from the wedding website only.", 403);

  const body = await request.json().catch(() => null);
  const files = body?.files;
  if (!Array.isArray(files) || files.length < 1 || files.length > MAX_UPLOAD) {
    return fail(`Choose between 1 and ${MAX_UPLOAD} photos.`, 400);
  }
  const valid = files.every(
    (f) =>
      typeof f?.name === "string" &&
      /^image\/(jpeg|png|webp|gif|heic|heif|avif)$/.test(f.type) &&
      Number.isInteger(f.size) &&
      f.size > 0 &&
      f.size <= MAX_FILE_MB * 1024 * 1024,
  );
  if (!valid) return fail(`Only photos up to ${MAX_FILE_MB} MB each can be uploaded.`, 400);

  const code = process.env.GUEST_UPLOAD_CODE?.trim();
  if (code && String(body.code || "").trim() !== code) {
    return fail("That upload code is not right. Check it with the family.", 401);
  }
  if (!isConfigured() || !folderOf(body.function)) {
    return fail("Photo upload is not open yet. Please try again once the celebrations begin.", 503);
  }

  const urls = new Array(files.length).fill(null);
  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      const i = next++;
      const name = files[i].name.replace(/[\\/\x00-\x1f]/g, "_").slice(-150);
      try {
        urls[i] = await createUpload(body.function, { ...files[i], name }, origin);
      } catch (error) {
        console.error(error);
      }
    }
  };
  await Promise.all(Array.from({ length: 10 }, worker));
  if (urls.every((u) => !u)) return fail("Google Drive did not accept the photos. Please try again.", 502);
  return Response.json({ urls });
}
