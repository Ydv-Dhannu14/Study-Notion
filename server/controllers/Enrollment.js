const Course = require("../models/Course");
const User = require("../models/User");
const mongoose = require("mongoose");

// Enroll Course
exports.enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user.id;

        // Validate
        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: "Course ID is required",
            });
        }

        // Check course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Already enrolled?
        const uid = new mongoose.Types.ObjectId(userId);
        if (course.studentsEnrolled.includes(uid)) {
            return res.status(400).json({
                success: false,
                message: "Student is already enrolled",
            });
        }

        // Add student → course
        course.studentsEnrolled.push(userId);
        await course.save();

        // Add course → student
        await User.findByIdAndUpdate(
            userId,
            { $push: { courses: courseId } },
            { new: true }
        );

        // Success
        return res.status(200).json({
            success: true,
            message: "Student successfully enrolled in the course"
        });

    } catch (error) {
        console.error("ENROLL ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Enrollment failed",
            error: error.message,
        });
    }
};
