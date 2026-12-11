
import mongoose from "mongoose";
import imagekit from "../config/imageKit.js";
import Resource from "../models/Resource.js";
import Subject from "../models/Subject.js";

// ADMIN: Upload PDF resource
export const uploadResource = async (req, res) => {
    let uploadedFileId = null;

    try {
        const {
            title,
            description,
            subject,
            resourceType
        } = req.body;

        if (!title?.trim() || !subject || !resourceType) {
            return res.status(400).json({
                success: false,
                message: "Title, subject and resource type are required."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a PDF file."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(subject)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID."
            });
        }

        const allowedTypes = [
            "notes",
            "pyq",
            "study-material"
        ];

        if (!allowedTypes.includes(resourceType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid resource type."
            });
        }

        const existingSubject = await Subject.findById(subject);

        if (!existingSubject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        const safeFileName = req.file.originalname.replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
        );

        // Upload PDF using the new ImageKit SDK
        const uploadedFile = await imagekit.files.upload({
            file: req.file.buffer.toString("base64"),
            fileName: `${Date.now()}-${safeFileName}`,
            folder: `/SemPrep/${resourceType}`,
            useUniqueFileName: true
        });

        uploadedFileId = uploadedFile.fileId;

        // Save resource details in MongoDB
        const resource = await Resource.create({
            title: title.trim(),
            description: description?.trim() || "",
            subject,
            resourceType,
            fileUrl: uploadedFile.url,
            fileName: req.file.originalname,
            uploadedBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "PDF uploaded successfully!",
            resource
        });

    } catch (error) {
        if (uploadedFileId) {
            try {
                await imagekit.files.delete(uploadedFileId);
            } catch (deleteError) {
                console.error("ImageKit cleanup error:", deleteError);
            }
        }

        console.error("Resource upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to upload PDF resource."
        });
    }
};


// STUDENT: Get resources for a subject
export const getSubjectResources = async (req, res) => {
    try {
        const { subjectId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(subjectId)) {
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

        const isEnrolled = req.user.subjects?.some(
            (id) => id.toString() === subjectId
        );

        if (!isEnrolled) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this subject."
            });
        }

        const resources = await Resource.find({
            subject: subjectId
        })
            .select(
                "title description resourceType fileUrl fileName createdAt"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: resources.length,
            resources
        });

    } catch (error) {
        console.error("Fetch resources error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch resources."
        });
    }
};
