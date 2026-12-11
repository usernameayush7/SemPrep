
import Note from "../models/Note.js";
import Subject from "../models/Subject.js";
import imagekit from "../config/imageKit.js";
import { toFile } from "@imagekit/nodejs";

export const getMyNotes = async (req, res) => {
    try {
        // Get the subjects selected by the logged-in student
        const studentSubjects = req.user.subjects;

        if (!studentSubjects || studentSubjects.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                notes: []
            });
        }

        // Find published notes belonging to those subjects
        const notes = await Note.find({
            subject: { $in: studentSubjects },
            isPublished: true
        })
            .populate("subject", "subjectName subjectCode")
            .populate("uploadedBy", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notes.length,
            notes
        });

    } catch (error) {
        console.error("Fetch notes error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch notes."
        });
    }
};

export const uploadNote = async (req, res) => {
    try {
        const { title, description, subject } = req.body;

        // Check required fields
        if (!title || !subject || !req.file) {
            return res.status(400).json({
                success: false,
                message: "Title, subject and PDF file are required."
            });
        }

        // Check whether the subject exists
        const existingSubject = await Subject.findById(subject);

        if (!existingSubject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found."
            });
        }

        // Upload PDF to ImageKit
        const uploadedFile = await imagekit.files.upload({
            file: await toFile(
                req.file.buffer,
                req.file.originalname
            ),
            fileName: `${Date.now()}-${req.file.originalname}`,
            folder: "/semprep/notes"
        });

        // Save note details in MongoDB
        const note = await Note.create({
            title: title.trim(),
            description: description || "",
            subject,
            fileUrl: uploadedFile.url,
            fileName: uploadedFile.name,
            fileId: uploadedFile.fileId,
            uploadedBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Note uploaded successfully!",
            note
        });

    } catch (error) {
        console.error("Upload note error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to upload note."
        });
    }
};
export const deleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Note not found."
            });
        }

        // Older notes may not have an ImageKit fileId.
        if (!note.fileId) {
            return res.status(409).json({
                success: false,
                message: "This note has no ImageKit file ID. It needs manual cleanup."
            });
        }

        // First delete the PDF from ImageKit.
        await imagekit.files.delete(note.fileId);

        // Then delete the note from MongoDB.
        await note.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Note and PDF deleted successfully."
        });

    } catch (error) {
        console.error("Delete note error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete note."
        });
    }
};
export const toggleNotePublish = async (req, res) => {
    try {
        const { id } = req.params;

        const note = await Note.findById(id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Note not found."
            });
        }

        note.isPublished = !note.isPublished;

        await note.save();

        return res.status(200).json({
            success: true,
            message: note.isPublished
                ? "Note published successfully."
                : "Note unpublished successfully.",
            note
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update note status.",
            error: error.message
        });
    }
};


