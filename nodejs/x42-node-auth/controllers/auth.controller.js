import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import UserModel from "../models/user.model.js";
import SessionModel from "../models/session.model.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/token.js";
import { hashToken } from "../utils/hash.js";
import { setAuthCookies, clearAuthCookies } from "../utils/cookies.js";

const REFRESH_MS = 7 * 24 * 60 * 60 * 1000; // keep in sync with REFRESH_TOKEN_EXPIRES=7d

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

export const register = async (req, res) => {
  const payload = req.body;

  try {
    if (!payload.name || !payload.email || !payload.password) {
      return res.status(400).json({
        success: false,
        message: "name, email and password are required",
      });
    }

    if (payload.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existing = await UserModel.findOne({ email: payload.email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const user = new UserModel({
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
    });

    await user.save();

    return res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: {
        user: toPublicUser(user),
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const login = async (req, res) => {
  const payload = req.body;

  try {
    const user = await UserModel.findOne({ email: payload.email });

    // Same message for "no user" and "wrong password" so attackers
    // cannot tell which emails exist.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      payload.password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Each login creates a new session (one per device / browser).
    const sessionId = new mongoose.Types.ObjectId();

    const accessToken = generateAccessToken(user._id, sessionId);
    const refreshToken = generateRefreshToken(user._id, sessionId);
    const refreshTokenHash = hashToken(refreshToken);

    await SessionModel.create({
      _id: sessionId,
      user: user._id,
      refreshTokenHash,
      expiresAt: new Date(Date.now() + REFRESH_MS),
    });

    // Dual delivery:
    //   web    -> httpOnly cookies
    //   mobile -> tokens in the JSON body
    setAuthCookies(res, { accessToken, refreshToken });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: toPublicUser(user),
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const refresh = async (req, res) => {
  try {
    // Mobile sends refreshToken in the body; web sends the cookie.
    const incomingToken = req.body?.refreshToken || req.cookies?.refreshToken;

    if (!incomingToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    const decoded = jwt.verify(incomingToken, process.env.REFRESH_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });

    if (decoded.type !== "refresh" || !decoded.sub || !decoded.sid) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const incomingHash = hashToken(incomingToken);
    const now = new Date();

    // Build the next pair of tokens BEFORE rotating, so we know the new hash.
    const accessToken = generateAccessToken(decoded.sub, decoded.sid);
    const newRefreshToken = generateRefreshToken(decoded.sub, decoded.sid);
    const newRefreshTokenHash = hashToken(newRefreshToken);

    // Rotate: only succeed if this exact refresh token is still the active one.
    // If it was already used (or revoked), the hash will not match -> 401.
    const updatedSession = await SessionModel.findOneAndUpdate(
      {
        _id: decoded.sid,
        user: decoded.sub,
        refreshTokenHash: incomingHash,
        revokedAt: null,
        expiresAt: { $gt: now },
      },
      {
        $set: {
          refreshTokenHash: newRefreshTokenHash,
          expiresAt: new Date(now.getTime() + REFRESH_MS),
        },
      },
      { new: true }
    );

    if (!updatedSession) {
      return res.status(401).json({
        success: false,
        message: "Session expired or revoked",
      });
    }

    setAuthCookies(res, {
      accessToken,
      refreshToken: newRefreshToken,
    });

    return res.status(200).json({
      success: true,
      message: "Token refresh successful",
      data: {
        accessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const logout = async (req, res) => {
  try {
    const { id, sessionId } = req.user;

    await SessionModel.updateOne(
      {
        _id: sessionId,
        user: id,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );

    clearAuthCookies(res);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const me = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: toPublicUser(user),
        sessionId: req.user.sessionId,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
