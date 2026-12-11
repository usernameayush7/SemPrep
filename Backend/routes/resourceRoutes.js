
import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
    uploadResource,
    getSubjectResources
} from "../controllers/resourceController.js";

const router = express.Router();

// Admin: Upload PDF
router.post(
    "/",
    protect,
    adminOnly,
    upload.single("file"),
    uploadResource
);

// Student: Get resources for a subject
router.get(
    "/subject/:subjectId",
    protect,
    getSubjectResources
);

export default router;
