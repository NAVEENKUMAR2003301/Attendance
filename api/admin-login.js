import { isAdmin, postOnly } from "./_shared.js";

export default postOnly(async ({ password }, res) => {
  if (!isAdmin(password)) return res.status(401).json({ error: "Incorrect password" });
  res.status(200).json({ ok: true });
});
