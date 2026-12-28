import { cloudinaryEnv, isAdmin, postOnly, sign } from "./_shared.js";

export default postOnly(async ({ password, publicIds }, res) => {
  if (!isAdmin(password)) return res.status(401).json({ error: "Incorrect password" });
  if (!Array.isArray(publicIds) || publicIds.length > 20) {
    return res.status(400).json({ error: "Send up to 20 files at a time" });
  }
  const { cloudName, apiKey, apiSecret } = cloudinaryEnv();
  for (const id of publicIds) {
    if (!String(id).startsWith("attendance/updates/")) continue;
    const params = { invalidate: "true", public_id: id, timestamp: Math.floor(Date.now() / 1000) };
    const body = new URLSearchParams({ ...params, api_key: apiKey, signature: sign(params, apiSecret) });
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, { method: "POST", body });
    const out = await r.json();
    if (!["ok", "not found"].includes(out.result)) {
      return res.status(502).json({ error: out.error?.message || "Cloudinary delete failed" });
    }
  }
  res.status(200).json({ ok: true });
});
