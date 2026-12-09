// ============================================================
// scripts/clear-leads.js
// Deletes every lead. Useful after a demo or before screenshots.
//
//   npm run db:clear-leads
//
// It asks for confirmation first, so it cannot wipe data by accident.
// Users are never touched.
// ============================================================

require("dotenv").config();
const readline = require("node:readline/promises");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.lead.count();

  if (count === 0) {
    console.log("No leads to delete. The inbox is already empty.");
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(
    `Delete all ${count} lead(s)? Type "yes" to confirm: `
  );
  rl.close();

  if (answer.trim().toLowerCase() !== "yes") {
    console.log("Cancelled. Nothing was deleted.");
    return;
  }

  const result = await prisma.lead.deleteMany();
  console.log(`Deleted ${result.count} lead(s). The admin account is untouched.`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
