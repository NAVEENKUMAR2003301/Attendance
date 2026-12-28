import { callApi } from "./api";

const MAX_PDF_MB = 5;

// Shrinks a picture and converts it to WebP inside the browser
export async function toWebp(file, maxSide = 1600) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/webp", 0.82));
  if (!blob || blob.type !== "image/webp") {
    throw new Error("This browser cannot create WebP images. Please use Chrome or Edge.");
  }
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
}

export function checkFile(file) {
  const isPdf = file.type === "application/pdf";
  if (!isPdf && !file.type.startsWith("image/")) return `${file.name}: only pictures and PDF files are allowed`;
  if (isPdf && file.size > MAX_PDF_MB * 1024 * 1024) return `${file.name}: PDF must be under ${MAX_PDF_MB} MB`;
  return "";
}

export async function uploadFile(file, { name, passkey, kind, maxSide }) {
  const ready = file.type === "application/pdf" ? file : await toWebp(file, maxSide);
  const { cloudName, apiKey, params, signature } = await callApi("cloudinary-sign", { name, passkey, kind });
  const form = new FormData();
  form.append("file", ready);
  form.append("api_key", apiKey);
  form.append("signature", signature);
  Object.entries(params).forEach(([k, v]) => form.append(k, v));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: form });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error?.message || "Upload failed");
  return {
    url: out.secure_url,
    publicId: out.public_id,
    name: ready.name,
    type: file.type === "application/pdf" ? "pdf" : "image",
  };
}
