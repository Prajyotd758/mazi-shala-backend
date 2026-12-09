// resource.service.ts
import crypto from "crypto";
import { AppError } from "../../utils/AppError.js";
const Z = process.env.BUNNY_STORAGE_ZONE!;
const base = `https://${process.env.BUNNY_STORAGE_HOST}/${Z}`; // e.g. storage.bunnycdn.com

export async function uploadResource(file: Express.Multer.File) {
  const safe = file.originalname.replace(/[^\w.\-]/g, "_");
  const fileRef = `resources/${crypto.randomUUID()}-${safe}`;
  const r = await fetch(`${base}/${fileRef}`, {
    method: "PUT",
    headers: {
      AccessKey: process.env.BUNNY_STORAGE_KEY!,
      "Content-Type": "application/octet-stream",
    },
    body: new Uint8Array(file.buffer),
  });
  if (!r.ok) {
    console.error(
      "BUNNY STORAGE:",
      r.status,
      await r.text(),
      `${base}/${fileRef}`
    );
    throw new AppError(502, "Resource upload failed");
  }
  // if (!r.ok) throw new AppError(502, "Resource upload failed");
  return { fileRef, fileName: file.originalname, size: file.size };
}

export const deleteResource = (fileRef: string) =>
  fetch(`${base}/${fileRef}`, {
    method: "DELETE",
    headers: { AccessKey: process.env.BUNNY_STORAGE_KEY! },
  }).catch(() => {});

// signed download URL (pull zone token auth)
export function signedFileUrl(fileRef: string) {
  const expires = Math.floor(Date.now() / 1000) + 3600;
  const path = `/${fileRef}`;
  const token = crypto
    .createHash("sha256")
    .update(process.env.BUNNY_FILES_TOKEN_KEY! + path + expires)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
  return `https://${process.env.BUNNY_FILES_HOST}${path}?token=${token}&expires=${expires}`;
}
