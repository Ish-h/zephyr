// ============================================================
// scripts/test-auth.js
// Exercises the auth API so you can see every case in one run.
// Start the server first (npm run dev), then:
//   node scripts/test-auth.js
// ============================================================

require("dotenv").config();

const BASE = process.env.API_URL || "http://localhost:5000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@zephyr.in";
const PASSWORD = process.env.ADMIN_PASSWORD || "Admin@123";

async function call(label, path, options = {}) {
  const response = await fetch(BASE + path, options);
  const body = await response.json().catch(() => ({}));
  console.log(`\n${label}`);
  console.log(`  ${options.method || "GET"} ${path} → ${response.status}`);
  console.log("  body:", JSON.stringify(body).slice(0, 140));
  return { status: response.status, body };
}

async function main() {
  // 1. Successful login
  const login = await call("1. LOGIN (correct credentials)", "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });

  // 2. Wrong password
  await call("2. LOGIN (wrong password)", "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: "wrong-password" }),
  });

  // 3. Missing fields
  await call("3. LOGIN (missing fields)", "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL }),
  });

  // 4. Protected route with the token
  if (login.body.token) {
    await call("4. ME (valid token)", "/api/auth/me", {
      headers: { Authorization: `Bearer ${login.body.token}` },
    });

    // 5. Protected route with a broken token
    await call("5. ME (invalid token)", "/api/auth/me", {
      headers: { Authorization: "Bearer not-a-real-token" },
    });
  }

  // 6. Protected route with no token at all
  await call("6. ME (no token)", "/api/auth/me");
}

main().catch((error) => {
  console.error("\nTest failed:", error.message);
  process.exit(1);
});
