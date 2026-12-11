
import mongoose from "mongoose";

const communityPostSchema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        // null means a general college-wide post.
        // An ObjectId means a subject-specific post.
        subject: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            default: null
        },

        likes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },
    {
        timestamps: true
    }
);

communityPostSchema.index({
    subject: 1,
    createdAt: -1
});

const CommunityPost = mongoose.model(
    "CommunityPost",
    communityPostSchema
);

export default CommunityPost;
