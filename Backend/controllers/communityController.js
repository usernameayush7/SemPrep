
import mongoose from "mongoose";
import CommunityPost from "../models/CommunityPost.js";
import CommunityComment from "../models/CommunityComment.js";
import Subject from "../models/Subject.js";

// Check whether a student is enrolled in a subject.
const isEnrolled = (user, subjectId) => {
    return (user.subjects || []).some(
        (id) => id.toString() === subjectId.toString()
    );
};

// CREATE POST
export const createPost = async (req, res) => {
    try {
        const { content, subject } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Post content is required."
            });
        }

        if (content.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Post cannot exceed 2000 characters."
            });
        }

        let subjectId = null;

        // If subject is provided, verify enrollment.
        if (subject) {
            if (!mongoose.isValidObjectId(subject)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject ID."
                });
            }

            const existingSubject = await Subject.findById(subject);

            if (!existingSubject) {
                return res.status(404).json({
                    success: false,
                    message: "Subject not found."
                });
            }

            if (!isEnrolled(req.user, subject)) {
                return res.status(403).json({
                    success: false,
                    message: "You are not enrolled in this subject."
                });
            }

            subjectId = subject;
        }

        const post = await CommunityPost.create({
            author: req.user._id,
            content: content.trim(),
            subject: subjectId
        });

        const populatedPost = await CommunityPost.findById(post._id)
            .populate("author", "name department semester")
            .populate("subject", "subjectName subjectCode");

        return res.status(201).json({
            success: true,
            message: "Post created successfully.",
            post: populatedPost
        });
    } catch (error) {
        console.error("Create post error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create post."
        });
    }
};

// GET GENERAL COMMUNITY POSTS
export const getGeneralPosts = async (req, res) => {
    try {
        const posts = await CommunityPost.find({ subject: null })
            .populate("author", "name department semester")
            .populate("subject", "subjectName subjectCode")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: posts.length,
            posts
        });
    } catch (error) {
        console.error("Get general posts error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch general posts."
        });
    }
};

// GET SUBJECT-WISE POSTS
export const getSubjectPosts = async (req, res) => {
    try {
        const { subjectId } = req.params;

        if (!mongoose.isValidObjectId(subjectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID."
            });
        }

        const subject = await Subject.findById(subjectId);

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        if (!isEnrolled(req.user, subjectId)) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this subject."
            });
        }

        const posts = await CommunityPost.find({
            subject: subjectId
        })
            .populate("author", "name department semester")
            .populate("subject", "subjectName subjectCode")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: posts.length,
            posts
        });
    } catch (error) {
        console.error("Get subject posts error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch subject posts."
        });
    }
};

// LIKE OR UNLIKE A POST
export const toggleLike = async (req, res) => {
    try {
        const { postId } = req.params;

        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const post = await CommunityPost.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        // Subject posts are only accessible to enrolled students.
        if (
            post.subject &&
            !isEnrolled(req.user, post.subject)
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot interact with this post."
            });
        }

        const alreadyLiked = post.likes.some(
            (id) => id.toString() === req.user._id.toString()
        );

        if (alreadyLiked) {
            await CommunityPost.updateOne(
                { _id: postId },
                { $pull: { likes: req.user._id } }
            );
        } else {
            await CommunityPost.updateOne(
                { _id: postId },
                { $addToSet: { likes: req.user._id } }
            );
        }

        const updatedPost = await CommunityPost.findById(postId);

        return res.status(200).json({
            success: true,
            liked: !alreadyLiked,
            likesCount: updatedPost.likes.length,
            message: alreadyLiked ? "Post unliked." : "Post liked."
        });
    } catch (error) {
        console.error("Toggle like error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update like."
        });
    }
};

// DELETE YOUR OWN POST
export const deletePost = async (req, res) => {
    try {
        const { postId } = req.params;

        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const post = await CommunityPost.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own posts."
            });
        }

        // Remove comments belonging to this post as well.
        await CommunityComment.deleteMany({ post: postId });
        await post.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Post and its comments deleted successfully."
        });
    } catch (error) {
        console.error("Delete post error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete post."
        });
    }
};

// ADD COMMENT
export const addComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { content } = req.body;

        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty."
            });
        }

        if (content.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot exceed 1000 characters."
            });
        }

        const post = await CommunityPost.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        if (
            post.subject &&
            !isEnrolled(req.user, post.subject)
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot comment on this post."
            });
        }

        const comment = await CommunityComment.create({
            post: postId,
            author: req.user._id,
            content: content.trim()
        });

        const populatedComment = await CommunityComment.findById(comment._id)
            .populate("author", "name department semester");

        return res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            comment: populatedComment
        });
    } catch (error) {
        console.error("Add comment error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add comment."
        });
    }
};

// GET COMMENTS FOR A POST
export const getComments = async (req, res) => {
    try {
        const { postId } = req.params;

        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const post = await CommunityPost.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        if (
            post.subject &&
            !isEnrolled(req.user, post.subject)
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot view these comments."
            });
        }

        const comments = await CommunityComment.find({
            post: postId
        })
            .populate("author", "name department semester")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            success: true,
            count: comments.length,
            comments
        });
    } catch (error) {
        console.error("Get comments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch comments."
        });
    }
};

// DELETE YOUR OWN COMMENT
export const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;

        if (!mongoose.isValidObjectId(commentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID."
            });
        }

        const comment = await CommunityComment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own comments."
            });
        }

        await comment.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully."
        });
    } catch (error) {
        console.error("Delete comment error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete comment."
        });
    }
};
