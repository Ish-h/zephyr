// ============================================================
// scripts/add-test-lead.js
// Inserts one sample lead so you have something to look at
// before the public form exists. Safe to run more than once.
// Run with: node scripts/add-test-lead.js
// ============================================================

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const lead = await prisma.lead.create({
    data: {
      fullName: "Test Customer",
      email: "test.customer@example.com",
      phone: "9999999999",
      service: "SEO",
      message: "This is a sample inquiry created for testing.",
    },
  });

  console.log("✅ Sample lead created:", lead.id, lead.fullName);
}

main()
  .catch((error) => {
    console.error("Failed:", error.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
