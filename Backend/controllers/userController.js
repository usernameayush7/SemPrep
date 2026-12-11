import Subject from "../models/Subject.js";

export const getMyProfile = async (req, res) => {
    try {
        // Populate subject references with actual subject details
        await req.user.populate({
            path: "subjects",
            select: "subjectName subjectCode"
        });

        return res.status(200).json({
            success: true,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                college: req.user.college,
                department: req.user.department,
                semester: req.user.semester,
                academicYear: req.user.academicYear,
                subjects: req.user.subjects,
                role: req.user.role,
                profileCompleted: req.user.profileCompleted
            }
        });

    } catch (error) {
        console.error("Profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
};

import mongoose from "mongoose";

export const setupStudentProfile = async (req, res) => {
    try {
        const {
            college,
            department,
            semester,
            academicYear,
            subjects
        } = req.body;

        // 1. Check required fields
        if (
            !college ||
            !department ||
            !semester ||
            !academicYear ||
            !Array.isArray(subjects) ||
            subjects.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all profile details."
            });
        }

        // 2. Validate semester
        const semesterNumber = Number(semester);

        if (
            !Number.isInteger(semesterNumber) ||
            semesterNumber < 1 ||
            semesterNumber > 12
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid semester."
            });
        }

        // 3. Validate subject IDs
        const uniqueSubjects = [...new Set(subjects)];

        const validIds = uniqueSubjects.every((id) =>
            mongoose.Types.ObjectId.isValid(id)
        );

        if (!validIds) {
            return res.status(400).json({
                success: false,
                message: "One or more subject IDs are invalid."
            });
        }

        // 4. Check that selected subjects match the student's details
        const matchingSubjects = await Subject.find({
            _id: { $in: uniqueSubjects },
            college: college.trim(),
            department: department.trim(),
            semester: semesterNumber,
            academicYear: academicYear.trim()
        });

        if (matchingSubjects.length !== uniqueSubjects.length) {
            return res.status(400).json({
                success: false,
                message: "Some selected subjects do not match your academic details."
            });
        }

        // 5. Update the logged-in student's profile
        req.user.college = college.trim();
        req.user.department = department.trim();
        req.user.semester = semesterNumber;
        req.user.academicYear = academicYear.trim();
        req.user.subjects = uniqueSubjects;
        req.user.profileCompleted = true;

        await req.user.save();

        // 6. Send updated profile
        return res.status(200).json({
            success: true,
            message: "Profile setup completed!",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                college: req.user.college,
                department: req.user.department,
                semester: req.user.semester,
                academicYear: req.user.academicYear,
                subjects: req.user.subjects,
                profileCompleted: req.user.profileCompleted
            }
        });

    } catch (error) {
        console.error("Profile setup error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to complete profile setup."
        });
    }
};