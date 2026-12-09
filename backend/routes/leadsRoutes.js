// ============================================================
// routes/leadsRoutes.js
// Mounted at /api/leads in server.js.
//
//   POST   /api/leads      public  → save a quote request
//   GET    /api/leads      admin   → list leads (optional ?status=)
//   PUT    /api/leads/:id  admin   → update status and/or notes
//   DELETE /api/leads/:id  admin   → delete a lead
//
// Validation lives on the server because the browser can be bypassed.
// ============================================================

const express = require("express");
const prisma = require("../lib/prisma");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

// The only values we accept. Change these in one place if the business changes.
const SERVICES = ["Web Development", "SEO", "Digital Marketing"];
const STATUSES = ["New", "Contacted", "Qualified", "Closed"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-() ]{7,20}$/;

// Convert any value to a trimmed string, or "" if it is not a string.
// This prevents numbers/objects from reaching the database by accident.
function asText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Validate and clean the body of POST /api/leads.
// Returns { data, errors }. errors is empty when the input is valid.
function validateNewLead(body = {}) {
  const data = {
    fullName: asText(body.fullName),
    email: asText(body.email).toLowerCase(),
    phone: asText(body.phone),
    service: asText(body.service),
    message: asText(body.message),
  };

  const errors = {};

  if (data.fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  } else if (data.fullName.length > 100) {
    errors.fullName = "Full name must be 100 characters or fewer.";
  }

  if (!EMAIL_PATTERN.test(data.email)) {
    errors.email = "Enter a valid email address.";
  } else if (data.email.length > 254) {
    errors.email = "Email is too long.";
  }

  if (!PHONE_PATTERN.test(data.phone)) {
    errors.phone = "Enter a valid phone number (7–20 digits, spaces, +, -, or brackets).";
  }

  if (!SERVICES.includes(data.service)) {
    errors.service = `Choose one of: ${SERVICES.join(", ")}.`;
  }

  if (data.message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  } else if (data.message.length > 2000) {
    errors.message = "Message must be 2000 characters or fewer.";
  }

  return { data, errors };
}

// Validate PUT /api/leads/:id. Both fields are optional, but at least one
// must be present. An empty notes string clears the note (stored as NULL).
function validateLeadUpdate(body = {}) {
  const data = {};
  const errors = {};

  if (body.status !== undefined) {
    const status = asText(body.status);
    if (!STATUSES.includes(status)) {
      errors.status = `Status must be one of: ${STATUSES.join(", ")}.`;
    } else {
      data.status = status;
    }
  }

  if (body.notes !== undefined) {
    if (typeof body.notes !== "string") {
      errors.notes = "Notes must be text.";
    } else {
      const notes = body.notes.trim();
      if (notes.length > 2000) {
        errors.notes = "Notes must be 2000 characters or fewer.";
      } else {
        data.notes = notes || null; // "" becomes NULL
      }
    }
  }

  if (Object.keys(data).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "Send at least one field to update: status or notes.";
  }

  return { data, errors };
}

// Turn ":id" into a positive integer, or return null.
function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ------------------------------------------------------------
// POST /api/leads — PUBLIC (no token)
// ------------------------------------------------------------
router.post("/", async (req, res, next) => {
  try {
    const { data, errors } = validateNewLead(req.body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please fix the highlighted fields.",
        errors,
      });
    }

    const lead = await prisma.lead.create({ data });

    res.status(201).json({
      message: "Thank you — your request has been received.",
      lead,
    });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// GET /api/leads — ADMIN ONLY
// Optional query: ?status=New
// ------------------------------------------------------------
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const where = {};

    if (req.query.status !== undefined) {
      const status = asText(req.query.status);
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter.",
          errors: { status: `Status must be one of: ${STATUSES.join(", ")}.` },
        });
      }
      where.status = status;
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" }, // newest first
    });

    res.json({ count: leads.length, leads });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// PUT /api/leads/:id — ADMIN ONLY
// ------------------------------------------------------------
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ message: "Lead id must be a positive number." });
    }

    const { data, errors } = validateLeadUpdate(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please fix the highlighted fields.",
        errors,
      });
    }

    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Lead not found." });
    }

    const lead = await prisma.lead.update({ where: { id }, data });

    res.json({ message: "Lead updated.", lead });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------
// DELETE /api/leads/:id — ADMIN ONLY
// ------------------------------------------------------------
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ message: "Lead id must be a positive number." });
    }

    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Lead not found." });
    }

    await prisma.lead.delete({ where: { id } });

    res.json({ message: "Lead deleted.", id });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
