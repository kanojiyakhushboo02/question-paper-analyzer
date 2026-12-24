import express from "express";
import { analyzeRepeated } from "../controllers/analysisController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/repeated-questions", protect, analyzeRepeated);

export default router;
