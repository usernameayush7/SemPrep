import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
    getMyProfile,
    setupStudentProfile
} from "../controllers/userController.js";

const router = express.Router();

router.get("/", protect, getMyProfile);
router.put("/setup", protect, setupStudentProfile);

export default router;