
import mongoose from "mongoose";

const videoResourceSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: "",
            trim: true
        },

        subject: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        youtubeUrl: {
            type: String,
            required: true,
            trim: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate video links for the same subject
videoResourceSchema.index(
    { subject: 1, youtubeUrl: 1 },
    { unique: true }
);

const VideoResource = mongoose.model(
    "VideoResource",
    videoResourceSchema
);

export default VideoResource;
