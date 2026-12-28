import crypto from "node:crypto";
import { cloudinaryEnv, isEmployee, postOnly, sign } from "./_shared.js";

const KINDS = {
  profile: { folder: "attendance/profile", formats: "webp" },
  update: { folder: "attendance/updates", formats: "webp,pdf" },
};

export default postOnly(async ({ name, passkey, kind }, res) => {
  const target = KINDS[kind];
  if (!target) return res.status(400).json({ error: "Unknown upload type" });
  if (!(await isEmployee(name, passkey))) {
    return res.status(401).json({ error: "Passkey check failed. Sign in again." });
  }
  const { cloudName, apiKey, apiSecret } = cloudinaryEnv();
  const params = {
    allowed_formats: target.formats,
    public_id: `${target.folder}/${crypto.randomUUID()}`,
    timestamp: Math.floor(Date.now() / 1000),
  };
  res.status(200).json({ cloudName, apiKey, params, signature: sign(params, apiSecret) });
});
