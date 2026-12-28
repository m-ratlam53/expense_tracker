import jwt from "jsonwebtoken";
import User from "../models/UserSchema.js";

// tokenVersion goes up when the password is reset, which makes older tokens invalid
export const createToken = (user) =>
  jwt.sign({ id: user._id.toString(), version: user.tokenVersion || 0 }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const readToken = (header = "") => {
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer") return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return null;
  }
};

// Rejects requests without a valid token. Controllers must take the caller's
// identity from req.userId, never from the request body or URL.
export const requireAuth = async (req, res, next) => {
  try {
    const payload = readToken(req.headers.authorization);
    const user = payload && (await User.findById(payload.id, "tokenVersion"));

    if (!user || (user.tokenVersion || 0) !== (payload.version || 0)) {
      return res.status(401).json({ success: false, message: "Please log in again" });
    }

    req.userId = user._id.toString();
    next();
  } catch (error) {
    next(error);
  }
};
