// Server-only helpers. Secrets are read here and never reach the browser.
import crypto from "node:crypto";

const DB_URL =
  process.env.FIREBASE_DB_URL ||
  "https://attendance-6ea49-default-rtdb.asia-southeast1.firebasedatabase.app";

export function cloudinaryEnv() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not set up. Add the three CLOUDINARY_ values to .env.");
  }
  return { cloudName, apiKey, apiSecret };
}

export function sign(params, secret) {
  const text = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(text + secret).digest("hex");
}

export async function isEmployee(name, passkey) {
  const res = await fetch(`${DB_URL}/employees.json`);
  if (!res.ok) throw new Error("Could not check the passkey with the database.");
  const all = (await res.json()) || {};
  return Object.values(all).some(
    (e) => e.name === name && e.passkey && String(e.passkey) === String(passkey)
  );
}

export function isAdmin(password) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD is not set in .env.");
  const hash = (v) => crypto.createHash("sha256").update(String(v)).digest();
  return crypto.timingSafeEqual(hash(password), hash(expected));
}

export function postOnly(handler) {
  return async (req, res) => {
    if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
    try {
      await handler(req.body || {}, res);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
}
