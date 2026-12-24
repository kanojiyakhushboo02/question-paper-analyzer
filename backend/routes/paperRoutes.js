import express from "express";
import {
  deletePaper,
  downloadPaperFile,
  getDashboardStats,
  getPaperById,
  listPapers,
  uploadPaper,
} from "../controllers/paperController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadPdf } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/upload", uploadPdf.single("file"), uploadPaper);
router.get("/stats", getDashboardStats);
router.get("/", listPapers);
router.get("/:id/file", downloadPaperFile);
router.get("/:id", getPaperById);
router.delete("/:id", deletePaper);

export default router;
