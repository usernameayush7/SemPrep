
import VideoResource from "../models/VideoResource.js";
import Subject from "../models/Subject.js";

// ADMIN: Add a YouTube video
export const addVideoResource = async (req, res) => {
    try {
        const { title, description, subject, youtubeUrl } = req.body;

        // Check required fields
        if (!title || !subject || !youtubeUrl) {
            return res.status(400).json({
                success: false,
                message: "Title, subject and YouTube URL are required."
            });
        }

        // Validate YouTube URL
        let parsedUrl;

        try {
            parsedUrl = new URL(youtubeUrl);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid YouTube URL."
            });
        }

        const allowedHosts = [
            "youtube.com",
            "www.youtube.com",
            "m.youtube.com",
            "youtu.be",
            "www.youtube-nocookie.com"
        ];

        if (!allowedHosts.includes(parsedUrl.hostname)) {
            return res.status(400).json({
                success: false,
                message: "Only YouTube links are allowed."
            });
        }

        // Check whether subject exists
        const existingSubject = await Subject.findById(subject);

        if (!existingSubject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        // Create video resource
        const video = await VideoResource.create({
            title: title.trim(),
            description: description?.trim() || "",
            subject,
            youtubeUrl: parsedUrl.toString(),
            uploadedBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Video resource added successfully!",
            video
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This video has already been added to this subject."
            });
        }

        console.error("Add video error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add video resource."
        });
    }
};


// STUDENT: Get videos belonging to a subject
export const getSubjectVideos = async (req, res) => {
    try {
        const { subjectId } = req.params;

        // Find the subject
        const subject = await Subject.findById(subjectId);

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        // Check whether this student is enrolled in the subject
        const isEnrolled = req.user.subjects.some(
            (id) => id.toString() === subjectId
        );

        if (!isEnrolled) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this subject."
            });
        }

        const videos = await VideoResource.find({
            subject: subjectId
        })
            .select("title description youtubeUrl createdAt")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: videos.length,
            videos
        });

    } catch (error) {
        console.error("Fetch videos error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch video resources."
        });
    }
};
