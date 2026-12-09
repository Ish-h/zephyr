// ============================================================
// middleware/authMiddleware.js
// A checkpoint for protected routes.
// It runs BEFORE the route handler; if the token is missing,
// invalid, or expired, it stops the request with 401.
// ============================================================

const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  // 1. The frontend must send: Authorization: Bearer <token>
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  // 2. Remove the word "Bearer " (7 characters) to get the raw token.
  const token = header.slice(7).trim();

  try {
    // 3. Verify the signature and the expiry using our secret.
    //    If either is wrong, jwt.verify throws an error.
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach the user id to the request so the route can use it
    //    as req.user.id.
    req.user = { id: payload.userId };

    // 5. Continue to the route handler.
    next();
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid token.";

    return res.status(401).json({ message });
  }
}

module.exports = requireAuth;
