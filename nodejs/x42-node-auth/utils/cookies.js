const isSecureCookie = () => process.env.COOKIE_SECURE === "true";
const sameSite = () => process.env.COOKIE_SAMESITE || "strict";

const ACCESS_MAX_AGE_MS = 15 * 60 * 1000; // keep in sync with ACCESS_TOKEN_EXPIRES=15m
const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // keep in sync with REFRESH_TOKEN_EXPIRES=7d

export const setAuthCookies = (res, { accessToken, refreshToken }) => {
  // Browser clients use these cookies. Mobile clients ignore them and use the JSON body.
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: sameSite(),
    path: "/",
    maxAge: ACCESS_MAX_AGE_MS,
  });

  // Path limited to /api/auth so the refresh cookie is not sent on every API call.
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: sameSite(),
    path: "/api/auth",
    maxAge: REFRESH_MAX_AGE_MS,
  });
};

export const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: sameSite(),
    path: "/",
  });

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: sameSite(),
    path: "/api/auth",
  });
};
