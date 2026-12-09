// ============================================================
// scripts/check-db.js
// A tiny debugging tool: prints what is currently in the database.
// Run with: node scripts/check-db.js
// ============================================================

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // select = only return these columns (never print password hashes)
  const users = await prisma.user.findMany({
    select: { id: true, email: true, createdAt: true },
  });

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  console.log("\nUSERS");
  console.table(users);

  console.log("LEADS");
  console.table(leads);

  console.log(`Totals → users: ${users.length}, leads: ${leads.length}\n`);
}

main()
  .catch((error) => {
    console.error("Check failed:", error.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
