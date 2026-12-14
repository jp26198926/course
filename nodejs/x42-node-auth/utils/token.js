import jwt from "jsonwebtoken";
import crypto from "node:crypto";

// Both tokens carry the same ids so we can link them to one session:
//   sub = user id, sid = session id, type = which secret is allowed
//   jti = unique id so two tokens issued in the same second are still different
export const generateAccessToken = (userId, sessionId) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      sid: sessionId.toString(),
      type: "access",
      jti: crypto.randomUUID(),
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m",
      algorithm: "HS256",
    }
  );
};

export const generateRefreshToken = (userId, sessionId) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      sid: sessionId.toString(),
      type: "refresh",
      jti: crypto.randomUUID(),
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d",
      algorithm: "HS256",
    }
  );
};
