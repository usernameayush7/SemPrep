
import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
    addVideoResource,
    getSubjectVideos
} from "../controllers/videoResourceController.js";

const router = express.Router();

// Admin: Add a YouTube video
router.post("/", protect, adminOnly, addVideoResource);

// Student: Get videos for a subject
router.get("/subject/:subjectId", protect, getSubjectVideos);

export default router;
