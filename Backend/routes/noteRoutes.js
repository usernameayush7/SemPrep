
import express from "express";

import {
    getMyNotes,
    uploadNote,
    deleteNote,
    toggleNotePublish
} from "../controllers/noteController.js";


import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", protect, getMyNotes);

router.post("/upload", protect, adminOnly, upload.single("file"), uploadNote);

router.delete("/:id", protect, adminOnly, deleteNote);

router.patch("/:id/publish", protect, adminOnly, toggleNotePublish);

router.post(
    "/upload",
    protect,
    adminOnly,
    upload.single("file"),
    uploadNote
);
router.delete("/:id", protect, adminOnly, deleteNote);

export default router;
