import mongoose from "mongoose";

// One row = one login session (device).
// We only store a hash of the refresh token, never the raw JWT.
const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

sessionSchema.index({ user: 1 });
sessionSchema.index({ expiresAt: 1 });
sessionSchema.index({ revokedAt: 1 });

const SessionModel = mongoose.model("session", sessionSchema);

export default SessionModel;
