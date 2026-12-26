import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_ACTIVE_SESSIONS = 5;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const getBaseCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  return { accessToken, refreshToken };
};

const storeRefreshToken = async (user, refreshToken) => {
  const now = new Date();
  const activeTokens = (user.refreshTokens || []).filter(
    (entry) => entry.expiresAt > now
  );

  activeTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
  });

  // Keep only the most recent active sessions per user
  user.refreshTokens = activeTokens.slice(-MAX_ACTIVE_SESSIONS);
  await user.save();
};

const setCookies = (res, accessToken, refreshToken) => {
  const base = getBaseCookieOptions();
  res.cookie("accessToken", accessToken, {
    ...base,
    maxAge: ACCESS_TOKEN_TTL_MS,
  });
  res.cookie("refreshToken", refreshToken, {
    ...base,
    maxAge: REFRESH_TOKEN_TTL_MS,
  });
};

const clearAuthCookies = (res) => {
  const base = getBaseCookieOptions();
  res.clearCookie("accessToken", base);
  res.clearCookie("refreshToken", base);
};

export const signup = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }

    const user = await User.create({ name, email, password });
    const { accessToken, refreshToken } = generateTokens(user._id);
    await storeRefreshToken(user, refreshToken);
    setCookies(res, accessToken, refreshToken);

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res.status(400).json({ message: firstError || "Invalid input" });
    }
    console.error("Error in signup controller:", error.message);
    return res.status(500).json({ message: "Unable to create account" });
  }
};

export const login = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      const { accessToken, refreshToken } = generateTokens(user._id);
      await storeRefreshToken(user, refreshToken);
      setCookies(res, accessToken, refreshToken);

      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    }

    return res.status(400).json({ message: "Invalid email or password" });
  } catch (error) {
    console.error("Error in login controller:", error.message);
    return res.status(500).json({ message: "Unable to log in" });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.REFRESH_TOKEN_SECRET
        );
        const tokenHash = hashToken(refreshToken);
        await User.findByIdAndUpdate(decoded.userId, {
          $pull: { refreshTokens: { tokenHash } },
        });
      } catch {
        // Ignore expired or invalid tokens so logout still clears browser cookies
      }
    }

    clearAuthCookies(res);
    return res.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Error in logout controller:", error.message);
    clearAuthCookies(res);
    return res.status(500).json({ message: "Server error during logout" });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "No refresh token provided" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch {
      clearAuthCookies(res);
      return res
        .status(401)
        .json({ message: "Invalid or expired refresh token" });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      clearAuthCookies(res);
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const tokenHash = hashToken(token);
    const now = new Date();
    const hasValidSession = (user.refreshTokens || []).some(
      (entry) => entry.tokenHash === tokenHash && entry.expiresAt > now
    );

    if (!hasValidSession) {
      clearAuthCookies(res);
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const accessToken = jwt.sign(
      { userId: decoded.userId },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "15m" }
    );

    res.cookie("accessToken", accessToken, {
      ...getBaseCookieOptions(),
      maxAge: ACCESS_TOKEN_TTL_MS,
    });

    return res.json({ message: "Token refreshed successfully" });
  } catch (error) {
    console.error("Error in refreshToken controller:", error.message);
    return res.status(500).json({ message: "Unable to refresh session" });
  }
};

export const getProfile = async (req, res) => {
  try {
    return res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });
  } catch (error) {
    console.error("Error in getProfile controller:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};
