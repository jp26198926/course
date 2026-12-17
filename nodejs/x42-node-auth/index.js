import dotEnv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { authRateLimit } from "./middlewares/auth.middleware.js";
import authRoutes from "./routes/auth.route.js";
import demoRoutes from "./routes/demo.route.js";

dotEnv.config();

const app = express();

// Security basics (see demo 40-node-security)
app.use(helmet());

// Web browsers need a concrete origin + credentials (httpOnly cookies).
// Mobile apps use Authorization: Bearer and ignore CORS entirely.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5175")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // No Origin header → mobile / curl / same-origin: allow (no CORS header needed).
      // Browser cross-origin → must be on the whitelist (never '*').
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Auth endpoints get a stricter rate limit (brute-force protection)
app.use("/api/auth", authRateLimit, authRoutes);
app.use("/api/demo", demoRoutes);

const PORT = process.env.PORT || 5000;

await mongoose.connect(process.env.MONGODB_URL);
console.log("DB Connected!");

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
