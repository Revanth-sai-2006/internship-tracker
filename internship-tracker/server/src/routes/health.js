import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

// GET /api/health: quick check that the API and the database are up.
router.get("/", (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

export default router;
