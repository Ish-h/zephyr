// ============================================================
// prisma/seed.js
// Creates the first admin account. Run once with:
//   npm run db:seed
// Safe to re-run: "upsert" updates if the email exists,
// otherwise inserts a new row.
// ============================================================

require("dotenv").config(); // load ADMIN_EMAIL / ADMIN_PASSWORD from .env
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@zephyr.in";
  const plainPassword = process.env.ADMIN_PASSWORD || "Admin@123";

  // bcrypt.hash(password, rounds) returns a one-way hash.
  // 10 rounds is a good, fast-enough default for development.
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const user = await prisma.user.upsert({
    where: { email },                 // look for this email
    update: { password: hashedPassword }, // if found, reset the password
    create: { email, password: hashedPassword }, // if not, create the user
  });

  console.log(`✅ Admin ready: ${user.email}`);
  // Never print the password on a hosted server: logs are retained and
  // readable by anyone with dashboard access. Locally it is handy.
  if (process.env.NODE_ENV !== "production") {
    console.log(`   Password (plain, for login testing): ${plainPassword}`);
  }
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error.message);
    process.exit(1); // tell the terminal the script failed
  })
  .finally(async () => {
    await prisma.$disconnect(); // close the database connection
  });
