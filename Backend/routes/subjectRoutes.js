import express from "express";
import { getSubjects } from "../controllers/subjectController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/search", protect, getSubjects);

export default router;