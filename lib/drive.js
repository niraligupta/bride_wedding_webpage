import "server-only";
import { functions } from "./wedding";



const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";

export class DriveError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

export function isConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN,
  );
}

export const folderOf = (id) => {
  const fn = functions.find((f) => f.id === id);
  return fn ? process.env[fn.env] : undefined;
};

let token = null;

async function getToken() {
  if (token && token.expires > Date.now()) return token.value;
  if (!isConfigured()) throw new DriveError("Google Drive is not connected", 503);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new DriveError(`Google login failed: ${data.error || res.status}. Run "npm run setup:drive" again.`);
  }
  token = { value: data.access_token, expires: Date.now() + (data.expires_in - 120) * 1000 };
  return token.value;
}

async function call(url, options = {}) {
  const res = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${await getToken()}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new DriveError(`Drive replied ${res.status}: ${text.slice(0, 300)}`, res.status === 404 ? 404 : 502);
  }
  return res;
}

export async function listPhotos(functionId) {
  const folder = folderOf(functionId);
  if (!folder) return [];
  const photos = [];
  let pageToken = "";
  do {
    const query = new URLSearchParams({
      q: `'${folder}' in parents and mimeType contains 'image/' and trashed = false`,
      fields: "nextPageToken,files(id,name,size,imageMediaMetadata(width,height))",
      orderBy: "createdTime desc",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) query.set("pageToken", pageToken);
    const data = await (await call(`${API}?${query}`)).json();
    for (const f of data.files || []) {
      photos.push({ id: f.id, name: f.name, size: Number(f.size) || 0, fn: functionId });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return photos;
}


export async function getPhoto(id) {
  if (!/^[\w-]{10,100}$/.test(id)) throw new DriveError("Photo not found", 404);
  const fields = "id,name,mimeType,size,parents,thumbnailLink,trashed";
  const file = await (await call(`${API}/${id}?fields=${fields}&supportsAllDrives=true`)).json();
  const allowed = functions.map((f) => process.env[f.env]).filter(Boolean);
  if (
    file.trashed ||
    !file.mimeType?.startsWith("image/") ||
    !file.parents?.some((p) => allowed.includes(p))
  ) {
    throw new DriveError("Photo not found", 404);
  }
  return file;
}

export const openOriginal = (id) => call(`${API}/${id}?alt=media&supportsAllDrives=true`);

export async function openThumbnail(file, width) {
  if (file.thumbnailLink) {
    try {
      return await call(file.thumbnailLink.replace(/=s\d+$/, `=s${width}`));
    } catch {
    }
  }
  return openOriginal(file.id);
}

export async function createUpload(functionId, file, origin) {
  const res = await call(`${UPLOAD}?uploadType=resumable&supportsAllDrives=true&fields=id`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": file.type,
      "X-Upload-Content-Length": String(file.size),
      Origin: origin,
    },
    body: JSON.stringify({ name: file.name, parents: [folderOf(functionId)] }),
  });
  return res.headers.get("location");
}
