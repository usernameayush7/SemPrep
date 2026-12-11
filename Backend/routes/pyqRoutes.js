
import express from "express";

import {
    uploadPYQ,
    getMyPYQs,
    deletePYQ,
    togglePYQPublish
} from "../controllers/pyqController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Student: Get PYQs for their enrolled subjects
router.get("/", protect, getMyPYQs);

// Admin: Upload a PYQ PDF
router.post(
    "/upload",
    protect,
    adminOnly,
    upload.single("file"),
    uploadPYQ
);

// Admin: Delete a PYQ and its ImageKit PDF
router.delete(
    "/:id",
    protect,
    adminOnly,
    deletePYQ
);

// Admin: Publish or unpublish a PYQ
router.patch(
    "/:id/publish",
    protect,
    adminOnly,
    togglePYQPublish
);

export default router;
