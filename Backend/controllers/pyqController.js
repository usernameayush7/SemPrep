
import PYQ from "../models/PYQ.js";
import Subject from "../models/Subject.js";
import imagekit from "../config/imagekit.js";
import { toFile } from "@imagekit/nodejs";

// 1. UPLOAD PYQ (ADMIN)
export const uploadPYQ = async (req, res) => {
    try {
        const {
            title,
            subject,
            semester,
            examYear,
            examType
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !subject ||
            !semester ||
            !examYear ||
            !req.file
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, subject, semester, exam year and PDF are required."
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

        // Validate semester against selected subject
        if (Number(semester) !== existingSubject.semester) {
            return res.status(400).json({
                success: false,
                message: "Semester does not match the selected subject."
            });
        }

        // Upload PDF to ImageKit
        const uploadedFile = await imagekit.files.upload({
            file: await toFile(
                req.file.buffer,
                req.file.originalname
            ),
            fileName: `${Date.now()}-${req.file.originalname}`,
            folder: "/semprep/pyqs"
        });

        // Save PYQ details in MongoDB
        const pyq = await PYQ.create({
            title: title.trim(),
            subject,
            semester: Number(semester),
            examYear: Number(examYear),
            examType: examType || "End Semester",
            fileUrl: uploadedFile.url,
            fileName: uploadedFile.name,
            fileId: uploadedFile.fileId,
            uploadedBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "PYQ uploaded successfully!",
            pyq
        });

    } catch (error) {
        console.error("Upload PYQ error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload PYQ.",
            error: error.message
        });
    }
};


// 2. GET PYQS FOR LOGGED-IN STUDENT
export const getMyPYQs = async (req, res) => {
    try {
        const studentSubjects = req.user.subjects;

        if (!studentSubjects || studentSubjects.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                pyqs: []
            });
        }

        const pyqs = await PYQ.find({
            subject: { $in: studentSubjects },
            isPublished: true
        })
            .populate("subject", "subjectName subjectCode")
            .populate("uploadedBy", "name")
            .sort({ examYear: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: pyqs.length,
            pyqs
        });

    } catch (error) {
        console.error("Get PYQs error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch PYQs.",
            error: error.message
        });
    }
};


// 3. DELETE PYQ (ADMIN)
export const deletePYQ = async (req, res) => {
    try {
        const { id } = req.params;

        const pyq = await PYQ.findById(id);

        if (!pyq) {
            return res.status(404).json({
                success: false,
                message: "PYQ not found."
            });
        }

        // Delete actual PDF from ImageKit
        if (!pyq.fileId) {
            return res.status(400).json({
                success: false,
                message: "This PYQ has no ImageKit file ID. Manual cleanup is required."
            });
        }

        await imagekit.files.delete(pyq.fileId);

        // Delete MongoDB document only after ImageKit deletion succeeds
        await PYQ.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "PYQ and its PDF deleted successfully."
        });

    } catch (error) {
        console.error("Delete PYQ error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete PYQ.",
            error: error.message
        });
    }
};


// 4. TOGGLE PYQ PUBLISH STATUS (ADMIN)
export const togglePYQPublish = async (req, res) => {
    try {
        const { id } = req.params;

        const pyq = await PYQ.findById(id);

        if (!pyq) {
            return res.status(404).json({
                success: false,
                message: "PYQ not found."
            });
        }

        const updatedPYQ = await PYQ.findByIdAndUpdate(
            id,
            {
                $set: {
                    isPublished: !pyq.isPublished
                }
            },
            {
                new: true,
                runValidators: false
            }
        );

        return res.status(200).json({
            success: true,
            message: updatedPYQ.isPublished
                ? "PYQ published successfully."
                : "PYQ unpublished successfully.",
            pyq: updatedPYQ
        });

    } catch (error) {
        console.error("Toggle PYQ publish error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update PYQ status.",
            error: error.message
        });
    }
};
