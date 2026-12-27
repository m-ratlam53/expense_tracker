import jwt from "jsonwebtoken";

export const createToken = (userId) =>
  jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Rejects requests without a valid token. Controllers must take the caller's
// identity from req.userId, never from the request body or URL.
export const requireAuth = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  try {
    if (scheme !== "Bearer") throw new Error("Missing token");
    req.userId = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }).id;
  } catch {
    return res.status(401).json({ success: false, message: "Please log in again" });
  }

  next();
};
