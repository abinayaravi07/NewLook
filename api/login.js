import bcrypt from "bcryptjs";
import { findUserByEmail, generateToken, sanitizeUser } from "./_lib/auth.js";
async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const { email, password } = req.body || {};
    const emailStr = String(email || "").trim();
    const passwordStr = String(password || "");
    if (!emailStr || !passwordStr) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const user = await findUserByEmail(emailStr);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });
    const matches = bcrypt.compareSync(passwordStr, user.passwordHash);
    if (!matches) return res.status(401).json({ error: "Invalid email or password" });
    const token = generateToken({ id: user.id, email: user.email });
    return res.json({
      success: true,
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to login" });
  }
}
export {
  handler as default
};
