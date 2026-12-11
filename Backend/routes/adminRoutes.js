
import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import { getAllSubjects } from "../controllers/adminController.js";

const router = express.Router();

router.get("/subjects", protect, adminOnly, getAllSubjects);

export default router;
