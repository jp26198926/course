import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import SessionModel from "../models/session.model.js";

// Brute-force protection for login / register / refresh
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
});

// Accept access token from either:
//   1) Authorization: Bearer <token>   (mobile apps)
//   2) accessToken cookie              (web browsers)
const getAccessToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return req.cookies?.accessToken;
};

export const authenticate = async (req, res, next) => {
  try {
    // 1. Get the access token (header or cookie)
    const accessToken = getAccessToken(req);
    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    // 2. Verify the JWT signature and expiry
    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });

    // 3. Make sure this is really an access token
    if (decoded.type !== "access" || !decoded.sub || !decoded.sid) {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }

    // 4. Session must still be active (not revoked / not expired)
    const session = await SessionModel.findOne({
      _id: decoded.sid,
      user: decoded.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired or revoked",
      });
    }

    // 5. Attach user + session info for later handlers
    req.user = {
      id: decoded.sub,
      sessionId: decoded.sid,
    };

    next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
      });
    }

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
