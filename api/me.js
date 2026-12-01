import { authenticateHeader, findUserById, sanitizeUser, updateUserPreferences } from "./_lib/auth.js";
async function handler(req, res) {
  const payload = authenticateHeader(req.headers.authorization);
  if (!payload) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (req.method === "GET") {
    const user = await findUserById(payload.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ user: sanitizeUser(user) });
  }
  if (req.method === "PATCH") {
    const { name, preferredModel } = req.body || {};
    const updated = await updateUserPreferences(payload.id, { name, preferredModel });
    if (!updated) return res.status(404).json({ error: "User not found" });
    return res.json({ success: true, user: sanitizeUser(updated) });
  }
  return res.status(405).json({ error: "Method not allowed" });
}
export {
  handler as default
};
