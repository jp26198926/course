import crypto from "node:crypto";

// SHA-256 is fine here: we only need a stable lookup key for the refresh token.
// Passwords use bcrypt instead (slow hash on purpose).
export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
