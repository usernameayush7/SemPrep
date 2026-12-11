
import express from "express";

import {
    createAnnouncement,
    getAnnouncements,
    updateAnnouncement,
    deleteAnnouncement
} from "../controllers/announcementController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Students and admins can view relevant announcements
router.get("/", protect, getAnnouncements);

// Only admins can create, update and delete
router.post("/", protect, adminOnly, createAnnouncement);
router.patch("/:id", protect, adminOnly, updateAnnouncement);
router.delete("/:id", protect, adminOnly, deleteAnnouncement);

export default router;
