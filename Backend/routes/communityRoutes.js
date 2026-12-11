
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
    createPost,
    getGeneralPosts,
    getSubjectPosts,
    toggleLike,
    deletePost,
    addComment,
    getComments,
    deleteComment
} from "../controllers/communityController.js";

const router = express.Router();

// All community routes require authentication.
router.use(protect);

// Posts
router.post("/posts", createPost);
router.get("/posts/general", getGeneralPosts);
router.get("/posts/subject/:subjectId", getSubjectPosts);
router.delete("/posts/:postId", deletePost);

// Likes
router.put("/posts/:postId/like", toggleLike);

// Comments
router.post("/posts/:postId/comments", addComment);
router.get("/posts/:postId/comments", getComments);
router.delete("/comments/:commentId", deleteComment);

export default router;
