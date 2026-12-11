
import express from "express";

import {
    getMyProfile,
    setupStudentProfile
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getMyProfile);

router.patch("/profile/setup", protect, setupStudentProfile);

export default router;
