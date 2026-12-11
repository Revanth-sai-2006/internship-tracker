import express from "express";
import { validationResult, check, query, param } from "express-validator";
import {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  patchApplicationStatus,
  getApplicationStats,
} from "../controllers/applicationController.js";

const router = express.Router();

// ---------- Validation helpers ----------
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: "Validation failed", details: errors.array() });
  }
  next();
}

const createValidation = [
  check("company")
    .not()
    .isEmpty()
    .withMessage("Company is required"),
  check("role")
    .not()
    .isEmpty()
    .withMessage("Role is required"),
  check("jobLink")
    .optional()
    .isURL({ require_protocol: "https" })
    .withMessage("Job link must be a valid https URL"),
  check("stipend")
    .optional()
    .isNumeric()
    .withMessage("Stipend must be a number"),
  check("appliedDate")
    .optional()
    .isISO8601()
    .withMessage("Applied date must be ISO 8601"),
  check("deadline")
    .optional()
    .isISO8601()
    .withMessage("Deadline must be ISO 8601"),
  check("notes")
    .optional()
    .isString()
    .withMessage("Notes must be a string")
    .custom((value) => {
      if (value.length > 1000) {
        throw new Error("Notes cannot exceed 1000 characters");
      }
      return true;
    }),
  check("status")
    .optional()
    .isIn(["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"])
    .withMessage("Invalid status"),
];

const listQueryValidation = [
  query("status")
    .optional()
    .isIn(["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"])
    .withMessage("Invalid status filter"),
  query("search")
    .optional()
    .isString()
    .withMessage("Search term must be a string"),
  query("sort")
    .optional()
    .isIn(["deadline", "-createdAt"])
    .withMessage("Sort must be 'deadline' or '-createdAt'"),
];

const paramIdValidation = [
  param("id")
    .not()
    .isEmpty()
    .withMessage("ID is required")
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage("Invalid MongoDB ObjectId"),
];

const updateValidation = [
  param("id")
    .not()
    .isEmpty()
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage("Invalid MongoDB ObjectId"),
  check("company")
    .optional()
    .not()
    .isEmpty()
    .withMessage("Company cannot be empty"),
  check("role")
    .optional()
    .not()
    .isEmpty()
    .withMessage("Role cannot be empty"),
  check("jobLink")
    .optional()
    .isURL({ require_protocol: "https" })
    .withMessage("Job link must be a valid https URL"),
  check("stipend")
    .optional()
    .isNumeric()
    .withMessage("Stipend must be a number"),
  check("appliedDate")
    .optional()
    .isISO8601()
    .withMessage("Applied date must be ISO 8601"),
  check("deadline")
    .optional()
    .isISO8601()
    .withMessage("Deadline must be ISO 8601"),
  check("notes")
    .optional()
    .isString()
    .withMessage("Notes must be a string")
    .custom((value) => {
      if (value.length > 1000) {
        throw new Error("Notes cannot exceed 1000 characters");
      }
      return true;
    }),
  check("status")
    .optional()
    .isIn(["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"])
    .withMessage("Invalid status"),
];

const deleteValidation = [
  param("id")
    .not()
    .isEmpty()
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage("Invalid MongoDB ObjectId"),
];

const patchStatusValidation = [
  param("id")
    .not()
    .isEmpty()
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage("Invalid MongoDB ObjectId"),
  check("status")
    .not()
    .isEmpty()
    .withMessage("Status is required")
    .isIn(["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"])
    .withMessage("Invalid status"),
];

// ---------- Routes ----------
router.get("/", listQueryValidation, handleValidationErrors, getApplications);
router.get("/:id", paramIdValidation, handleValidationErrors, getApplicationById);
router.post("/", createValidation, handleValidationErrors, createApplication);
router.put("/:id", updateValidation, handleValidationErrors, updateApplication);
router.delete("/:id", deleteValidation, handleValidationErrors, deleteApplication);
router.patch("/:id/status", patchStatusValidation, handleValidationErrors, patchApplicationStatus);
router.get("/stats", getApplicationStats);

export default router;