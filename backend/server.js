// ============================================================
// server.js — the entry point of our backend.
// Running `npm run dev` executes this file with Node.js.
// Its job: create an Express app, register middleware/routes,
// then listen for HTTP requests on a port.
// ============================================================

// 1. Read the .env file and copy its values into process.env.
//    Must run BEFORE anything reads process.env (like PORT below).
require("dotenv").config();

// 2. Import the packages we installed with npm.
const express = require("express"); // the web framework
const cors = require("cors");       // lets our frontend (port 3000) call this API (port 5000)

// 2b. Import our own route files (added in later steps).
const authRoutes = require("./routes/authRoutes");
const leadRoutes = require("./routes/leadsRoutes");

// 2c. Fail fast: a missing secret would make every login token invalid.
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is missing from .env — server cannot start.");
  process.exit(1);
}

// 3. Create the Express application. This object holds all
//    routes and middleware; it is not listening yet.
const app = express();

// 4. Global middleware. Middleware = a function that runs on
//    EVERY request, in the order it is added here.

// CORS decides which browser origins may call this API.
//
//   development (CORS_ORIGIN empty)  → allow every origin, so localhost works
//   production  (CORS_ORIGIN set)    → allow only the listed origins
//
// Example production value in .env:
//   CORS_ORIGIN="https://zephyr.vercel.app,https://zephyr.in"
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim()) // "a, b" → ["a", "b"]
  .filter(Boolean);               // drop empty entries

app.use(allowedOrigins.length > 0 ? cors({ origin: allowedOrigins }) : cors());
app.use(express.json());  // reads a JSON request body and puts it on req.body

// 5. Tiny logger (our own middleware) so the terminal shows
//    each request while we're learning. Remove it later if you like.
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // hand control to the next middleware/route
});

// 6. A test route. GET / means "when someone visits the root URL".
//    req = incoming request, res = the response we send back.
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Hey im learning",
    time: new Date().toISOString(),
  });
});

// 7. Mount route files. The prefix is added here, so the route file
//    only needs to define "/login", not "/api/auth/login".
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);

// 8. Catch-all 404: any request that reached this point matched no route.
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.url}` });
});

// 9. Central error handler. Express recognises it by its FOUR parameters.
//    Any error passed to next(error) ends up here.
app.use((error, req, res, next) => {
  console.error("❌", error);
  res.status(500).json({ message: "Internal server error." });
});

// 10. Pick the port: value from .env, or 5000 if it is missing.
const PORT = process.env.PORT || 5000;

// 11. Start listening. The callback runs once the server is ready.
app.listen(PORT, () => {
  console.log(`✅ API listening on http://localhost:${PORT}`);
});
