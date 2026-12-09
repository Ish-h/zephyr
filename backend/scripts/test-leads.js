// ============================================================
// scripts/test-leads.js
// Exercises every leads endpoint, with and without a token.
// Start the server first (npm run dev), then:
//   npm run test:leads
// ============================================================

require("dotenv").config();

const BASE = process.env.API_URL || "http://localhost:5000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@zephyr.in";
const PASSWORD = process.env.ADMIN_PASSWORD || "Admin@123";
const TEST_EMAIL = "api.test@example.com";

let token = "";
let failures = 0;

async function request(method, path, body, useToken = true) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (useToken && token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

async function test(label, method, path, { body, useToken = true, expect } = {}) {
  const result = await request(method, path, body, useToken);
  const passed = result.status === expect;
  if (!passed) failures += 1;

  const preview = JSON.stringify(result.data);
  console.log(`\n${passed ? "✅" : "❌"} ${label}`);
  console.log(`   ${method} ${path} → ${result.status} (expected ${expect})`);
  console.log(`   ${preview.length > 170 ? preview.slice(0, 170) + "..." : preview}`);

  return result.data;
}

async function main() {
  // ---- Log in once; every admin call reuses this token ----
  const login = await request("POST", "/api/auth/login", { email: EMAIL, password: PASSWORD }, false);
  token = login.data.token || "";
  if (!token) throw new Error("Login failed — check ADMIN_EMAIL / ADMIN_PASSWORD in .env");
  console.log("Logged in. Token:", token.slice(0, 24) + "...");

  // ---- Clean up leftovers from a previous failed run ----
  const existing = await request("GET", "/api/leads");
  const leftovers = (existing.data.leads || []).filter((lead) => lead.email === TEST_EMAIL);
  for (const lead of leftovers) {
    await request("DELETE", `/api/leads/${lead.id}`);
  }
  if (leftovers.length) console.log(`Cleaned up ${leftovers.length} leftover test lead(s).`);

  // ---- 1. Create a valid lead (public) ----
  const created = await test("Create valid lead (public)", "POST", "/api/leads", {
    useToken: false,
    expect: 201,
    body: {
      fullName: "API Test",
      email: TEST_EMAIL,
      phone: "+91 98765 43210",
      service: "SEO",
      message: "This is an automated API test lead.",
    },
  });
  const leadId = created.lead && created.lead.id;

  // ---- 2. Reject missing fields ----
  await test("Reject empty body", "POST", "/api/leads", {
    useToken: false,
    expect: 400,
    body: {},
  });

  // ---- 3. Reject an unknown service ----
  await test("Reject unknown service", "POST", "/api/leads", {
    useToken: false,
    expect: 400,
    body: {
      fullName: "API Test",
      email: TEST_EMAIL,
      phone: "9876543210",
      service: "Flyer Design",
      message: "This service is not in the allowed list.",
    },
  });

  // ---- 4. Admin list requires a token ----
  await test("List leads without token", "GET", "/api/leads", { useToken: false, expect: 401 });

  // ---- 5. Admin list works with a token ----
  await test("List leads with token", "GET", "/api/leads", { expect: 200 });

  // ---- 6. Filter by status ----
  await test("Filter status=New", "GET", "/api/leads?status=New", { expect: 200 });

  // ---- 7. Reject an invalid filter ----
  await test("Filter status=Bogus", "GET", "/api/leads?status=Bogus", { expect: 400 });

  // ---- 8. Update status and notes ----
  await test("Update status + notes", "PUT", `/api/leads/${leadId}`, {
    expect: 200,
    body: { status: "Contacted", notes: "Called on Monday. Interested in SEO." },
  });

  // ---- 9. Reject an invalid status ----
  await test("Update with invalid status", "PUT", `/api/leads/${leadId}`, {
    expect: 400,
    body: { status: "Pending" },
  });

  // ---- 10. Update a lead that does not exist ----
  await test("Update missing lead", "PUT", "/api/leads/999999", {
    expect: 404,
    body: { status: "Closed" },
  });

  // ---- 11. Delete requires a token ----
  await test("Delete without token", "DELETE", `/api/leads/${leadId}`, {
    useToken: false,
    expect: 401,
  });

  // ---- 12. Delete works with a token ----
  await test("Delete with token", "DELETE", `/api/leads/${leadId}`, { expect: 200 });

  // ---- 13. Deleting again returns 404 ----
  await test("Delete the same lead again", "DELETE", `/api/leads/${leadId}`, { expect: 404 });

  console.log(failures === 0 ? "\n🎉 All lead tests passed." : `\n❌ ${failures} test(s) failed.`);
  process.exitCode = failures === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error("\nTest run crashed:", error.message);
  process.exit(1);
});
