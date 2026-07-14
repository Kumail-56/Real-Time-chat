import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signAccessToken, signRefreshToken } from "../utils/auth.js";

export const register = async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;
    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(409).json({ message: "Email or username already in use" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, username, email, password: hashed });
    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({ user, accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);
    user.refreshToken = refreshToken;
    user.status = "online";
    user.lastSeen = new Date();
    await user.save();

    res.json({ user: user.toJSON(), accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: "No refresh token" });
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken)
      return res.status(401).json({ message: "Invalid refresh token" });
    const accessToken = signAccessToken(user._id);
    res.json({ accessToken });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const logout = async (req, res) => {
  try {
    req.user.refreshToken = "";
    req.user.status = "offline";
    req.user.lastSeen = new Date();
    await req.user.save();
    res.json({ message: "Logged out" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const me = async (req, res) => {
  res.json(req.user);
};

export const search = async (req, res) => {
  const q = req.query.q || "";
  const users = await User.find({
    _id: { $ne: req.user._id },
    $or: [
      { username: new RegExp(q, "i") },
      { fullName: new RegExp(q, "i") },
      { email: new RegExp(q, "i") },
    ],
  }).limit(20);
  res.json(users);
};

export const updateProfile = async (req, res) => {
  const { fullName, username, bio, phone, avatarUrl } = req.body;
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { fullName, username, bio, phone, avatarUrl },
    { new: true }
  );
  res.json(updated);
};

import { verifyRefreshToken } from "../utils/auth.js";
