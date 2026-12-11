
import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            trim: true,
            maxlength: 150
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },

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
    { timestamps: true }
);

const Post = mongoose.model("Post", postSchema);

export default Post;
