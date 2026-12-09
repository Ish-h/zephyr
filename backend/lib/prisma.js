// ============================================================
// lib/prisma.js
// One shared PrismaClient for the whole backend.
// Every route imports THIS instead of creating its own client,
// so we keep a single connection pool to the database.
// ============================================================

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

module.exports = prisma;
